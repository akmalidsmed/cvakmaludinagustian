import streamlit as st
from streamlit.components.v1 import html as st_html

st.set_page_config(page_title="CV Akmaludin Agustian", page_icon="📝", layout="wide")

def load(path:str)->str:
    with open(path, "r", encoding="utf-8") as f:
        return f.read()

html = load("index.html")
css = load("style.css")
js = load("pong.js")

# Inject CSS & JS in place of markers
html = html.replace("/*INLINE_CSS*/", css)
html = html.replace("/*INLINE_JS*/", js)

st_html(html, height=4300, scrolling=True)
