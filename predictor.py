import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import LabelEncoder

class MoviePredictor:
    def __init__(self, data_path):
        self.data_path = data_path
        self.model = None
        self.meta = {}
        self.features = [
            'theater_year', 'runtime_in_minutes', 
            'tomatometer_rating', 'tomatometer_count', 
            'rating_encoded', 'tomatometer_status_encoded', 
            'studio_encoded', 'genre_encoded'
        ]

    def train(self):
        # Using xlrd engine as seen in previous scripts for this .xls file
        df = pd.read_excel(self.data_path, engine='xlrd')
        df = df.dropna(subset=['audience_rating'])
        
        df['runtime_in_minutes'] = df['runtime_in_minutes'].fillna(df['runtime_in_minutes'].median())
        for col in ['genre', 'directors', 'writers', 'cast', 'studio_name']:
            df[col] = df[col].fillna('Unknown')
        
        df['in_theaters_date'] = pd.to_datetime(df['in_theaters_date'], errors='coerce')
        df['theater_year'] = df['in_theaters_date'].dt.year.fillna(0).astype(int)
        
        df['primary_genre'] = df['genre'].apply(lambda x: x.split(',')[0] if ',' in str(x) else x)

        df['rating'] = df['rating'].astype(str)
        df['tomatometer_status'] = df['tomatometer_status'].astype(str)
        df['studio_name'] = df['studio_name'].astype(str)
        df['primary_genre'] = df['primary_genre'].astype(str)

        le_rating = LabelEncoder().fit(df['rating'])
        le_status = LabelEncoder().fit(df['tomatometer_status'])
        le_studio = LabelEncoder().fit(df['studio_name'])
        le_genre = LabelEncoder().fit(df['primary_genre'])
        
        df['rating_encoded'] = le_rating.transform(df['rating'])
        df['tomatometer_status_encoded'] = le_status.transform(df['tomatometer_status'])
        df['studio_encoded'] = le_studio.transform(df['studio_name'])
        df['genre_encoded'] = le_genre.transform(df['primary_genre'])
        
        X = df[self.features]
        y = df['audience_rating']
        
        self.model = RandomForestRegressor(n_estimators=100, random_state=42)
        self.model.fit(X, y)
        
        self.meta = {
            'ratings': sorted(df['rating'].unique().tolist()),
            'statuses': sorted(df['tomatometer_status'].unique().tolist()),
            'genres': sorted(df['primary_genre'].unique().tolist()),
            'studios': sorted(df['studio_name'].unique().tolist()),
            'le_rating': le_rating,
            'le_status': le_status,
            'le_studio': le_studio,
            'le_genre': le_genre
        }

    def get_ui_metadata(self):
        if not self.meta:
            self.train()
        return {
            'ratings': self.meta['ratings'],
            'statuses': self.meta['statuses'],
            'genres': self.meta['genres'],
            'studios': self.meta['studios']
        }

    def predict(self, data):
        if not self.model:
            self.train()
            
        def safe_transform(le, val):
            try:
                return le.transform([str(val)])[0]
            except ValueError:
                # If unseen label, return 0 as a fallback
                return 0
                
        input_data = pd.DataFrame([{
            'theater_year': data['theater_year'],
            'runtime_in_minutes': data['runtime_in_minutes'],
            'tomatometer_rating': data['tomatometer_rating'],
            'tomatometer_count': data['tomatometer_count'],
            'rating_encoded': safe_transform(self.meta['le_rating'], data['rating']),
            'tomatometer_status_encoded': safe_transform(self.meta['le_status'], data['status']),
            'studio_encoded': safe_transform(self.meta['le_studio'], data['studio']),
            'genre_encoded': safe_transform(self.meta['le_genre'], data['genre'])
        }])
        
        return self.model.predict(input_data)[0]
