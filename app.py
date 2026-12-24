
import os
from pathlib import Path

from flask import Flask, render_template_string, send_file, abort

app = Flask(__name__)

BASE_DIR = Path(__file__).resolve().parent

GOOSE_IMAGE = BASE_DIR / "goose.png"
INSTALLER = BASE_DIR / "Goose Browser Setup 0.0.0.exe"

HTML = r"""
<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">

    <title>Goose Browser — Официальный сайт</title>

    <style>
        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
        }

        :root {
            --bg: #101114;
            --panel: #191b20;
            --panel-hover: #22252c;
            --orange: #ff9d35;
            --text: #f5f5f5;
            --muted: #a4a6ad;
            --border: #2b2e35;
        }

        body {
            background: var(--bg);
            color: var(--text);
            font-family: Arial, sans-serif;
            line-height: 1.6;
        }

        header {
            width: 100%;
            padding: 20px 8%;
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 1px solid var(--border);
            background: #15171b;
        }

        .logo {
            display: flex;
            align-items: center;
            gap: 12px;
            font-size: 21px;
            font-weight: bold;
        }

        .logo img {
            width: 45px;
            height: 45px;
            object-fit: contain;
        }

        nav {
            display: flex;
            gap: 25px;
        }

        nav a {
            color: var(--muted);
            text-decoration: none;
            transition: 0.2s;
        }

        nav a:hover {
            color: var(--orange);
        }

        .hero {
            min-height: 600px;
            padding: 90px 20px;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            text-align: center;
        }

        .hero img {
            width: 160px;
            height: 160px;
            object-fit: contain;
            margin-bottom: 25px;
        }

        .hero h1 {
            font-size: clamp(38px, 7vw, 65px);
            margin-bottom: 15px;
        }

        .hero h1 span {
            color: var(--orange);
        }

        .hero p {
            max-width: 650px;
            color: var(--muted);
            font-size: 18px;
            margin-bottom: 30px;
        }

        .download-button {
            display: inline-block;
            padding: 16px 35px;
            background: var(--orange);
            color: #171717;
            text-decoration: none;
            font-weight: bold;
            font-size: 17px;
            border-radius: 12px;
            transition: 0.2s;
        }

        .download-button:hover {
            background: #ffb45f;
            transform: translateY(-3px);
        }

        .release {
            margin-top: 18px;
            color: var(--muted);
            font-size: 14px;
        }

        section {
            padding: 75px 8%;
        }

        .section-title {
            text-align: center;
            font-size: 34px;
            margin-bottom: 40px;
        }

        .section-title span {
            color: var(--orange);
        }

        .features {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
            gap: 20px;
        }

        .feature {
            padding: 28px;
            background: var(--panel);
            border: 1px solid var(--border);
            border-radius: 16px;
            transition: 0.2s;
        }

        .feature:hover {
            background: var(--panel-hover);
            transform: translateY(-4px);
        }

        .feature h3 {
            color: var(--orange);
            margin-bottom: 12px;
            font-size: 20px;
        }

        .feature p {
            color: var(--muted);
        }

        .about {
            background: #15171b;
            text-align: center;
        }

        .about p {
            max-width: 750px;
            margin: auto;
            color: var(--muted);
            font-size: 17px;
        }

        .search-link {
            color: var(--orange);
            text-decoration: none;
            font-weight: bold;
        }

        .search-link:hover {
            text-decoration: underline;
        }

        .installer {
            text-align: center;
        }

        .installer p {
            color: var(--muted);
            margin-bottom: 25px;
        }

        footer {
            padding: 25px 8%;
            text-align: center;
            border-top: 1px solid var(--border);
            color: var(--muted);
            font-size: 14px;
        }

        @media (max-width: 600px) {
            header {
                flex-direction: column;
                gap: 15px;
            }

            nav {
                flex-wrap: wrap;
                justify-content: center;
                gap: 15px;
            }

            .hero {
                min-height: 500px;
            }

            section {
                padding: 55px 6%;
            }
        }
    </style>
</head>

<body>

<header>
    <div class="logo">
        <img src="/goose.png" alt="Goose">
        <span>Goose Browser</span>
    </div>

    <nav>
        <a href="#features">Возможности</a>
        <a href="#about">О браузере</a>
        <a href="#installer">Скачать</a>
    </nav>
</header>

<main>
    <div class="hero">
        <img src="/goose.png" alt="Goose Browser">

        <h1>Goose <span>Browser</span></h1>

        <p>
            Браузер с собственным характером.
            Открывайте сайты, работайте с вкладками
            и используйте встроенный Goose Search.
        </p>

        <a class="download-button" href="/download">
            Скачать браузер
        </a>

        <div class="release">
            Официальный релиз — 31 декабря
        </div>
    </div>

    <section id="features">
        <h2 class="section-title">
            Возможности <span>браузера</span>
        </h2>

        <div class="features">
            <div class="feature">
                <h3>Вкладки</h3>
                <p>
                    Открывайте несколько сайтов
                    в одном окне браузера.
                </p>
            </div>

            <div class="feature">
                <h3>Chromium</h3>
                <p>
                    Современный движок для
                    просмотра веб-страниц.
                </p>
            </div>

            <div class="feature">
                <h3>Goose Search</h3>
                <p>
                    Собственный поисковик,
                    встроенный в экосистему Goose.
                </p>
            </div>

            <div class="feature">
                <h3>Удобный интерфейс</h3>
                <p>
                    Тёмное оформление и
                    фирменный стиль Goose.
                </p>
            </div>
        </div>
    </section>

    <section class="about" id="about">
        <h2 class="section-title">
            О <span>Goose Browser</span>
        </h2>

        <p>
            Goose Browser — браузер проекта Goose.
            Он создан для удобного просмотра сайтов
            и повседневной работы в интернете.

            В экосистему также входит
            <a class="search-link"
               href="https://goosesearch.onrender.com"
               target="_blank">
                Goose Search
            </a>
            — собственная поисковая система проекта.
        </p>
    </section>

    <section class="installer" id="installer">
        <h2 class="section-title">
            Установщик <span>Goose Browser</span>
        </h2>

        <p>
            Скачайте установщик для Windows
            и установите браузер на свой компьютер.
        </p>

        <a class="download-button" href="/download">
            Скачать установщик
        </a>
    </section>
</main>

<footer>
    © 2026 Goose Browser. Все права защищены.
</footer>

</body>
</html>
"""


@app.route("/")
def home():
    return render_template_string(HTML)


@app.route("/goose.png")
def goose_image():
    if not GOOSE_IMAGE.is_file():
        abort(404)

    return send_file(
        GOOSE_IMAGE,
        mimetype="image/png",
        conditional=True
    )


@app.route("/download")
def download():
    if not INSTALLER.is_file():
        return "Установщик пока не загружен.", 404

    return send_file(
        INSTALLER,
        as_attachment=True,
        download_name="Goose Browser Setup 0.0.0.exe",
        mimetype="application/vnd.microsoft.portable-executable"
    )


@app.route("/health")
def health():
    return {"status": "ok"}


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 10000))

    app.run(
        host="0.0.0.0",
        port=port,
        debug=False
    )
