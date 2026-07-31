"""
model.py
Defines the blood demand forecasting model: feature engineering,
training helper, and prediction helper used by both train.py and app.py.
"""

import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import LabelEncoder

FEATURE_COLUMNS = ['blood_type_encoded', 'day_of_week', 'month', 'is_weekend']
TARGET_COLUMN = 'units_requested'

BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']


def build_label_encoder():
    encoder = LabelEncoder()
    encoder.fit(BLOOD_TYPES)
    return encoder


def prepare_features(df: pd.DataFrame, encoder: LabelEncoder) -> pd.DataFrame:
    """Add engineered features required by the model."""
    df = df.copy()
    df['date'] = pd.to_datetime(df['date'])
    if 'day_of_week' not in df.columns:
        df['day_of_week'] = df['date'].dt.dayofweek
    if 'month' not in df.columns:
        df['month'] = df['date'].dt.month
    if 'is_weekend' not in df.columns:
        df['is_weekend'] = (df['day_of_week'] >= 5).astype(int)
    df['blood_type_encoded'] = encoder.transform(df['blood_type'])
    return df


def train_model(df: pd.DataFrame):
    """Train a RandomForestRegressor on historical demand data.

    Returns (model, encoder).
    """
    encoder = build_label_encoder()
    df = prepare_features(df, encoder)

    X = df[FEATURE_COLUMNS]
    y = df[TARGET_COLUMN]

    model = RandomForestRegressor(
        n_estimators=200,
        max_depth=8,
        random_state=42,
        n_jobs=-1,
    )
    model.fit(X, y)
    return model, encoder


def predict_demand(model, encoder, blood_type: str, target_dates: list):
    """Predict demand for a blood type across a list of pandas Timestamps.

    Returns a list of dicts: [{date, predicted_units}, ...]
    """
    records = []
    for date in target_dates:
        day_of_week = date.dayofweek
        month = date.month
        is_weekend = int(day_of_week >= 5)
        bt_encoded = encoder.transform([blood_type])[0]
        records.append({
            'blood_type_encoded': bt_encoded,
            'day_of_week': day_of_week,
            'month': month,
            'is_weekend': is_weekend,
        })

    X = pd.DataFrame(records)[FEATURE_COLUMNS]
    predictions = model.predict(X)

    results = []
    for date, pred in zip(target_dates, predictions):
        results.append({
            'date': date.strftime('%Y-%m-%d'),
            'predicted_units': max(0, round(float(pred), 1)),
        })
    return results
