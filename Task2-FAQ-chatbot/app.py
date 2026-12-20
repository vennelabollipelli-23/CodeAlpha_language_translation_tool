from flask import Flask, render_template, request, jsonify
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from nltk.stem import PorterStemmer
import re

from faq_data import faqs

app = Flask(__name__)

stemmer = PorterStemmer()

# Words that do not add much meaning
stop_words = {
    "the", "is", "are", "a", "an", "to", "of",
    "and", "in", "on", "for", "do", "does",
    "what", "how", "can", "i", "my", "me",
    "it", "this", "that", "should", "will"
}


# NLP preprocessing
def preprocess_text(text):
    words = re.findall(r"[a-zA-Z0-9]+", text.lower())

    processed_words = [
        stemmer.stem(word)
        for word in words
        if word not in stop_words
    ]

    return " ".join(processed_words)


# Prepare FAQ questions
processed_questions = [
    preprocess_text(faq["question"])
    for faq in faqs
]

vectorizer = TfidfVectorizer(ngram_range=(1, 2))

faq_vectors = vectorizer.fit_transform(processed_questions)


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/ask", methods=["POST"])
def ask():

    data = request.get_json(silent=True) or {}
    user_question = data.get("question", "").strip()

    if not user_question:
        return jsonify({
            "answer": "Please enter a question.",
            "matched": False
        })

    processed_user_question = preprocess_text(user_question)

    if not processed_user_question:
        return jsonify({
            "answer": "Please enter a meaningful question.",
            "matched": False
        })

    user_vector = vectorizer.transform([processed_user_question])

    similarities = cosine_similarity(
        user_vector,
        faq_vectors
    )[0]

    best_match_index = similarities.argmax()
    best_score = float(similarities[best_match_index])

    # Minimum similarity threshold
    if best_score >= 0.18:
        answer = faqs[best_match_index]["answer"]

        return jsonify({
            "answer": answer,
            "matched": True,
            "confidence": round(best_score * 100, 2)
        })

    return jsonify({
        "answer": "Sorry, I couldn't find a suitable answer. Please try asking another question related to the CodeAlpha internship.",
        "matched": False
    })


if __name__ == "__main__":
    app.run(debug=True) 