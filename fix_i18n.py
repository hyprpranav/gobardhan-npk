import json
import re

content = open('js/language.js', 'r', encoding='utf-8').read()

# Add missing translations
additions_en = '''
        "analysis.soil.title": "Soil Analysis",
        "analysis.slurry.title": "Slurry Analysis",
        "analysis.compare.title": "Soil + Slurry Compare",
        "nav.cropBook.title": "Crop Book",
        "nav.npkCalculator.title": "NPK Calculator",
        "nav.aiAssistant.title": "AI Assistant",
'''

additions_ta = '''
        "analysis.soil.title": "மண் பகுப்பாய்வு",
        "analysis.slurry.title": "சாணி பகுப்பாய்வு",
        "analysis.compare.title": "மண் + சாணி ஒப்பீடு",
        "nav.cropBook.title": "பயிர் புத்தகம்",
        "nav.npkCalculator.title": "NPK கால்குலேட்டர்",
        "nav.aiAssistant.title": "AI உதவியாளர்",
'''

content = content.replace('"analysis.title": "What would you like to analyse?",', '"analysis.title": "What would you like to analyse?",\n' + additions_en)
content = content.replace('"analysis.title": "எதை பகுப்பாய்வு செய்ய விரும்புகிறீர்கள்?",', '"analysis.title": "எதை பகுப்பாய்வு செய்ய விரும்புகிறீர்கள்?",\n' + additions_ta)

with open('js/language.js', 'w', encoding='utf-8') as f:
    f.write(content)
