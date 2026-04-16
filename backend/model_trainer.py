import pandas as pd
import numpy as np
import joblib
import os
from sklearn.ensemble import RandomForestRegressor, RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import train_test_split

class FilmForecastTrainer:
    def __init__(self, data_path):
        self.data_path = data_path
        self.regressor = None
        self.classifier = None
        self.meta = {}
        
    def simulate_features(self, df):
        # Setting random seed for reproducibility
        np.random.seed(42)
        n = len(df)
        
        # Determine logical budget bins based on studio type
        major_studios = ['Universal Pictures', 'Warner Bros. Pictures', '20th Century Fox', 'Paramount Pictures', 'Sony Pictures Entertainment', 'Walt Disney Pictures']
        
        def calculate_budget(studio):
            if studio in major_studios:
                return np.random.uniform(50, 250) # Millions
            return np.random.uniform(5, 50)
            
        df['budget_millions'] = df['studio_name'].apply(calculate_budget)
        df['marketing_budget_millions'] = df['budget_millions'] * np.random.uniform(0.3, 0.7, n)
        
        # Popularity metrics (1-100)
        # Higher tomatometer rating usually correlates with higher popularity
        base_pop = df['tomatometer_rating'].fillna(50) / 2
        df['cast_popularity'] = np.clip(base_pop + np.random.normal(50, 15, n), 1, 100)
        df['director_popularity'] = np.clip(base_pop + np.random.normal(40, 20, n), 1, 100)
        
        # Ensure correct dates
        df['in_theaters_date'] = pd.to_datetime(df['in_theaters_date'], errors='coerce')
        df['release_month'] = df['in_theaters_date'].dt.month.fillna(6).astype(int)
        
        # Hit/Average/Flop classification
        # Hit >= 75, Flop < 50
        def classify_success(rating):
            if rating >= 75: return "Hit"
            elif rating >= 50: return "Average"
            return "Flop"
            
        df['success_class'] = df['audience_rating'].apply(classify_success)
        return df

    def train(self):
        print("Loading data...")
        df = pd.read_excel(self.data_path, engine='xlrd')
        df = df.dropna(subset=['audience_rating'])
        
        # Cleanup
        df['runtime_in_minutes'] = df['runtime_in_minutes'].fillna(df['runtime_in_minutes'].median())
        for col in ['genre', 'directors', 'writers', 'cast', 'studio_name']:
            df[col] = df[col].fillna('Unknown')
        
        print("Simulating features...")
        df = self.simulate_features(df)
        
        df['primary_genre'] = df['genre'].apply(lambda x: x.split(',')[0] if ',' in str(x) else x)

        categories = ['primary_genre', 'studio_name']
        encoders = {}
        for cat in categories:
            df[cat] = df[cat].astype(str)
            encoders[cat] = LabelEncoder().fit(df[cat])
            df[f"{cat}_encoded"] = encoders[cat].transform(df[cat])
            
        # Features for models
        features = [
            'budget_millions', 'marketing_budget_millions', 
            'cast_popularity', 'director_popularity', 
            'release_month', 'runtime_in_minutes',
            'primary_genre_encoded', 'studio_name_encoded'
        ]
        
        X = df[features]
        y_reg = df['audience_rating']
        y_cls = df['success_class']
        
        # Train Regressor (Rating Prediction)
        print("Training Rating Regressor...")
        self.regressor = RandomForestRegressor(n_estimators=100, max_depth=15, random_state=42)
        self.regressor.fit(X, y_reg)
        
        # Train Classifier (Success Probability & Class)
        print("Training Success Classifier...")
        self.classifier = RandomForestClassifier(n_estimators=100, max_depth=15, random_state=42)
        self.classifier.fit(X, y_cls)
        
        # Meta for UI
        self.meta = {
            'genres': sorted(df['primary_genre'].unique().tolist()),
            'studios': sorted(df['studio_name'].unique().tolist()),
            'encoders': encoders,
            'features': features,
            'feature_importances': dict(zip(features, self.regressor.feature_importances_)),
            'classes': self.classifier.classes_.tolist()
        }
        
        # Add the raw dataframe to meta for "Similar Movies" query
        self.meta['data_subset'] = df[['movie_title', 'primary_genre', 'budget_millions', 'audience_rating']].dropna().to_dict('records')


        # Save artifacts
        os.makedirs(os.path.dirname('backend/model/'), exist_ok=True)
        joblib.dump({
            'regressor': self.regressor,
            'classifier': self.classifier,
            'meta': self.meta
        }, 'backend/model/film_forecast_model.pkl')
        print("Model saved to backend/model/film_forecast_model.pkl")

if __name__ == "__main__":
    SOURCE_DATA = r'C:\Users\BALAMURUGAN\OneDrive\Desktop\Data Science\Machine Learning\zoho_dataset\Rotten_Tomatoes_Movies3.xls\Rotten_Tomatoes_Movie.csv'
    trainer = FilmForecastTrainer(SOURCE_DATA)
    trainer.train()
