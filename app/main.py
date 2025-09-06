import os
import json
import re
import logging
from PIL import Image
import numpy as np
import tensorflow as tf
from flask import Flask, request, jsonify
from flask_cors import CORS
import google.generativeai as genai
from werkzeug.utils import secure_filename

# Suppress TensorFlow warnings (optional)
os.environ['TF_ENABLE_ONEDNN_OPTS'] = '0'  # Disable oneDNN if not needed
tf.get_logger().setLevel(logging.ERROR)    # Reduce TensorFlow logging

app = Flask(__name__)
CORS(app)

# Get the working directory
working_dir = os.path.dirname(os.path.abspath(__file__))
model_path = os.path.join(working_dir, 'trained_model', 'plant_disease_prediction_model.h5')

# Load model and class indices with error handling
try:
    model = tf.keras.models.load_model(model_path, compile=False)  # Load without compiling first
    model.compile(optimizer='adam', loss='categorical_crossentropy', metrics=['accuracy'])  # Recompile
    with open(os.path.join(working_dir, 'class_indices.json'), 'r') as f:
        class_indices = json.load(f)
except Exception as e:
    print(f"Error loading model or class indices: {e}")
    raise

# Configure Gemini API
genai_api_key = 'AIzaSyCaLGMi6zxrhDRHTdARy_oqgvTP6vojJhk'  # Replace with your actual Gemini API key
try:
    genai.configure(api_key=genai_api_key)
    gemini_model = genai.GenerativeModel('gemini-1.5-flash')
except Exception as e:
    print(f"Error configuring Gemini API: {e}")
    raise

# Create uploads directory
uploads_dir = os.path.join(working_dir, 'uploads')
os.makedirs(uploads_dir, exist_ok=True)

def load_and_preprocess_image(image_path, target_size=(224, 224)):
    try:
        img = Image.open(image_path).convert('RGB')  # Ensure RGB format
        img = img.resize(target_size)
        img_array = np.array(img)
        img_array = np.expand_dims(img_array, axis=0)
        img_array = img_array.astype('float32') / 255.
        return img_array
    except Exception as e:
        raise Exception(f"Error processing image: {e}")

def predict_image_class(model, image_path, class_indices):
    try:
        preprocessed_img = load_and_preprocess_image(image_path)
        predictions = model.predict(preprocessed_img, verbose=0)  # Suppress prediction logs
        predicted_class_index = np.argmax(predictions, axis=1)[0]
        predicted_class_name = class_indices.get(str(predicted_class_index), "Unknown")
        return predicted_class_name
    except Exception as e:
        raise Exception(f"Error predicting class: {e}")

def get_disease_info(disease_name):
    prompt = f"""
    Provide detailed information about {disease_name} in the following JSON format:
    {{
        "diseaseName": "{disease_name}",
        "causes": "Describe the causes of the disease.",
        "symptoms": "Describe the symptoms of the disease.",
        "suggestions": [
            "List of suggestions to manage the disease."
        ],
        "fertilizers": [
            "List of recommended fertilizers not just nitrogen and phosphorus and potassium, give original fertilizers used in market."
        ]
    }}

    Ensure all information is accurate and specific to {disease_name}. Provide at least three suggestions and two recommended fertilizers.
    """
    try:
        response = gemini_model.generate_content(prompt)
        cleaned_response = re.sub(r'```json\n|\n```', '', response.text).strip()
        disease_info = json.loads(cleaned_response)
        return disease_info
    except (json.JSONDecodeError, AttributeError) as e:
        print(f"Error processing Gemini response: {e}")
        return {
            "diseaseName": disease_name,
            "causes": "Information unavailable",
            "symptoms": "Information unavailable",
            "suggestions": [],
            "fertilizers": []
        }

@app.route('/')
def home():
    return "Flask server is running!"

@app.route('/predict', methods=['POST'])
def predict():
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No file part in the request'}), 400

        file = request.files['file']
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400

        filename = secure_filename(file.filename)
        file_path = os.path.join(uploads_dir, filename)
        
        try:
            file.save(file_path)
            prediction = predict_image_class(model, file_path, class_indices)
            disease_info = get_disease_info(prediction)
        finally:
            if os.path.exists(file_path):
                os.remove(file_path)

        return jsonify(disease_info)
    except Exception as e:
        print(f"Prediction error: {e}")
        return jsonify({'error': f'Internal server error: {str(e)}'}), 500

if __name__ == '__main__':
    app.run(debug=False, port=8000, host='0.0.0.0')