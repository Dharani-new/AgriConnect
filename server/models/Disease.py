import os
import json
import re
from PIL import Image
import numpy as np
import tensorflow as tf
from flask import Flask, request, jsonify
from flask_cors import CORS
import google.generativeai as genai

app = Flask(__name__)
CORS(app)

# Get the working directory
working_dir = os.path.dirname(os.path.abspath(__file__))
model_path = os.path.join(working_dir, 'trained_model', 'plant_disease_prediction_model.h5')
# model_path = os.path.join(working_dir, 'trained_model', 'potatoes.h5')

# Load the model with compile=True to include optimizer state
model = tf.keras.models.load_model(model_path, compile=True)
class_indices = json.load(open(os.path.join(working_dir, 'class_indices.json')))

genai_api_key = 'AIzaSyCaLGMi6zxrhDRHTdARy_oqgvTP6vojJhk'  # Replace with your actual Gemini API key

genai.configure(api_key=genai_api_key)
# Ensure the generative model is set correctly
gemini_model = genai.GenerativeModel('gemini-1.5-flash')

# Create uploads directory if it doesn't exist
uploads_dir = os.path.join(working_dir, 'uploads')
os.makedirs(uploads_dir, exist_ok=True)

def load_and_preprocess_image(image_path, target_size=(224, 224)):
    img = Image.open(image_path)
    img = img.resize(target_size)
    img_array = np.array(img)
    img_array = np.expand_dims(img_array, axis=0)
    img_array = img_array.astype('float32') / 255.
    return img_array

def predict_image_class(model, image_path, class_indices):
    preprocessed_img = load_and_preprocess_image(image_path)
    predictions = model.predict(preprocessed_img)
    predicted_class_index = np.argmax(predictions, axis=1)[0]
    predicted_class_name = class_indices[str(predicted_class_index)]
    return predicted_class_name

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
            "List of recommended fertilizers not just nitrogen and phosporous and potassuim , give original fertilizers used in market."
        ]
    }}

    Ensure all information is accurate and specific to {disease_name}. Provide at least three suggestions and two recommended fertilizers.
    """
    response = gemini_model.generate_content(prompt)
    try:
        cleaned_response = re.sub(r'```json\n|\n```', '', response.text).strip()
        disease_info = json.loads(cleaned_response)
    except json.JSONDecodeError as e:
        print(f"Error decoding JSON: {e}")
        print(f"Response text: {response.text}")
        disease_info = {}

    return disease_info

@app.route('/predict', methods=['POST'])
def predict():
    if 'file' not in request.files:
        return jsonify({'error': 'No file part'})

    file = request.files['file']
    if file.filename == '':
        return jsonify({'error': 'No selected file'})

    if file:
        file_path = os.path.join(uploads_dir, file.filename)
        try:
            # Save the file to the uploads directory
            file.save(file_path)
            prediction = predict_image_class(model, file_path, class_indices)
            os.remove(file_path)  # Remove the file after prediction

            disease_info = get_disease_info(prediction)
            return jsonify(disease_info)
        except Exception as e:
            return jsonify({'error': str(e)})

if __name__ == '__main__':
    app.run(debug=False,port=8000)  # Set debug to False for production