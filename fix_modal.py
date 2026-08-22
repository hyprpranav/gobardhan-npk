import glob
import re

html_files = glob.glob('*.html')
for f in html_files:
    try:
        content = open(f, 'r', encoding='utf-8').read()
    except UnicodeDecodeError:
        content = open(f, 'r', encoding='utf-16').read()
        
    new_style = 'display:none;position:fixed;inset:0;z-index:500;align-items:center;justify-content:center;background:rgba(0,0,0,0.4);backdrop-filter:blur(4px);'
    
    content = re.sub(r'style="display:none;[^"]*display:flex;[^"]*"', f'style="{new_style}"', content)
    
    with open(f, 'w', encoding='utf-8') as out:
        out.write(content)
