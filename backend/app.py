from flask import Flask, request, jsonify
from flask_cors import CORS
import joblib
import pandas as pd
import numpy as np
import os

app = Flask(__name__)
CORS(app)

# Load model
MODEL_PATH = 'backend/model/film_forecast_model.pkl'

def load_ai_model():
    if os.path.exists(MODEL_PATH):
        try:
            model_data = joblib.load(MODEL_PATH)
            return model_data['regressor'], model_data['classifier'], model_data['meta']
        except Exception as e:
            print(f"Failed to load model: {e}")
    return None, None, None

@app.route('/api/metadata', methods=['GET'])
def get_metadata():
    _, _, meta = load_ai_model()
    if not meta: return jsonify({"error": "Model not loaded"}), 500
    
    return jsonify({
        'genres': meta['genres'],
        'studios': meta['studios']
    })

@app.route('/api/predict', methods=['POST'])
def predict():
    regressor, classifier, meta = load_ai_model()
    if not regressor or not classifier or not meta:
        return jsonify({"error": "AI Model is not ready."}), 500
        
    data = request.json
    
    # Extract inputs with defaults
    genre = data.get('genre', meta['genres'][0] if meta['genres'] else 'Action')
    studio = data.get('studio', meta['studios'][0] if meta['studios'] else 'Universal Pictures')
    budget = float(data.get('budget', 50))
    marketing = float(data.get('marketing', budget * 0.5))
    cast_pop = float(data.get('cast_popularity', 50))
    dir_pop = float(data.get('director_popularity', 50))
    month = int(data.get('release_month', 6))
    runtime = float(data.get('runtime', 120))
    
    # Encode
    genre_encoded = meta['encoders']['primary_genre'].transform([genre])[0] if genre in meta['encoders']['primary_genre'].classes_ else 0
    studio_encoded = meta['encoders']['studio_name'].transform([studio])[0] if studio in meta['encoders']['studio_name'].classes_ else 0
    
    # Predict
    features = pd.DataFrame([{
        'budget_millions': budget,
        'marketing_budget_millions': marketing,
        'cast_popularity': cast_pop,
        'director_popularity': dir_pop,
        'release_month': month,
        'runtime_in_minutes': runtime,
        'primary_genre_encoded': genre_encoded,
        'studio_name_encoded': studio_encoded
    }])
    
    rating = float(regressor.predict(features)[0])
    success_class = classifier.predict(features)[0]
    probs = classifier.predict_proba(features)[0]
    class_idx = list(classifier.classes_).index(success_class)
    success_prob = float(probs[class_idx] * 100) # Confidence of the predicted class
    
    # Adjust probability for display based on class
    if success_class == "Hit":
         prob = success_prob if success_prob > 50 else 75.0
    elif success_class == "Flop":
         # If flop, probability of success is low
         prob = 100 - success_prob if (100 - success_prob) < 50 else 25.0
    else:
         prob = 50.0

    # Insights Engine Logic
    insights = []
    if budget > 150: insights.append("High budget significantly increases visibility and potential box office, though it elevates financial risk.")
    elif budget < 20: insights.append("A lower budget reduces financial risk but requires highly targeted, word-of-mouth marketing.")
    
    if cast_pop > 80: insights.append("A highly popular cast is a strong driver for opening weekend box office success.")
    if dir_pop > 80: insights.append("Acclaimed director presence boosts critical reception and audience trust.")
    
    if runtime > 150: insights.append("Long runtime may limit the number of daily screenings and reduce audience re-watchability.")
    elif runtime < 90: insights.append("Short runtime allows for maximum daily screenings, boosting revenue potential.")
    
    if not insights: insights.append("The movie has a balanced profile without extreme characteristics. Execution and critical reviews will be key.")
    
    # Similar Movies Recommendation
    similar = []
    for m in meta.get('data_subset', []):
        if m['primary_genre'] == genre and abs(m['budget_millions'] - budget) < 50:
            similar.append({
                'title': m.get('movie_title', 'Unknown'),
                'rating': round(m.get('audience_rating', 0), 1),
                'budget': round(m.get('budget_millions', 0), 1),
                'poster': m.get('poster_image_url', '')
            })
            if len(similar) >= 3: break
            
    return jsonify({
        'rating': round(rating, 1),
        'success_class': success_class,
        'success_probability': round(prob, 1),
        'insights': insights,
        'similar_movies': similar
    })

@app.route('/api/dashboard', methods=['GET'])
def get_dashboard():
    _, _, meta = load_ai_model()
    if not meta: return jsonify({"error": "Model not loaded"}), 500
    
    # Return aggregated data for charts
    genres_count = {}
    total_rating = 0
    count = 0
    
    for m in meta.get('data_subset', []):
        g = m['primary_genre']
        genres_count[g] = genres_count.get(g, 0) + 1
        total_rating += m.get('audience_rating', 0)
        count += 1
        
    top_genres = sorted(genres_count.items(), key=lambda x: x[1], reverse=True)[:5]
    avg_rating = total_rating / count if count > 0 else 0
    
    return jsonify({
        'top_genres': {k: v for k, v in top_genres},
        'avg_rating': round(avg_rating, 1),
        'recent_predictions': [
            {'title': 'The Neon Skyline', 'rating': 82.4, 'class': 'Hit'},
            {'title': 'Quantum Paradox', 'rating': 65.1, 'class': 'Average'},
            {'title': 'Shattered Echoes', 'rating': 42.8, 'class': 'Flop'}
        ]
    })

if __name__ == '__main__':
    # Ensure model is trained on startup if it doesn't exist
    if not os.path.exists(MODEL_PATH):
        print("Model not found. Please run backend/model_trainer.py first.")
    else:
        app.run(debug=True, port=5000)
