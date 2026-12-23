# JGS 

[English](#english) · [Русский](#русский)

> ⚠️ **Work in progress / Проект в разработке.** Features and the data format may change. / Возможности и формат данных могут меняться.

---

## English

A static website that turns JSON files from the `json/` folder into an interactive graph: **file → arrays → records**. Built for catalogues of security and OSINT tools, but it works with any data in this format. Works on GitHub Pages, no build step or server.

### Features

- Three-level graph, each file in its own muted colour
- Click a node to see its description, fields, clickable links and contents
- Interface and descriptions in Russian or English (Auto / RU / EN, remembered in the browser)
- Search by names, descriptions and links, plus tags: `tag: cli archive`
- Collapse / expand nodes (double click), "Collapse all" / "Expand all"
- Drag nodes to arrange them yourself; a branch follows its parent, hold Shift to move one node
- Spacing slider, list of all graphs and tags

### Project structure

```
index.html      page and logic
style.css       styles
json/           data files (one file = one graph)
```

### Run on GitHub Pages

1. Put the files in a public repository.
2. Settings → Pages → *Deploy from a branch* → `main` / `(root)`.
3. Open `https://<user>.github.io/<repo>/`.

For a custom domain add `?repo=<user>/<repo>` to the address. The file list is requested from the GitHub API (60 requests per hour per IP without authorisation).

### Run locally

```
python -m http.server
```

Then open `http://localhost:8000`. Opening `index.html` directly will not work.

### JSON format

```json
{
  "title_ru": "Название графа",
  "title_en": "Graph title",
  "description": { "ru": "Описание", "en": "Description" },
  "first_array": {
    "title_ru": "Название массива",
    "title_en": "Array title",
    "description_ru": "Описание массива",
    "description_en": "Array description",
    "items": [
      {
        "name": "Record name",
        "url": "https://example.com",
        "description_ru": "Описание записи",
        "description_en": "Record description",
        "tags": ["cli", "open-source"]
      }
    ]
  }
}
```

Every top-level key that holds an array (or an object with `items`) becomes a branch. Extra fields are shown in the "Fields" table. See `example.json` (keep it outside `json/`).

### Notes

- Tools in the catalogue are for authorised testing, research, labs and CTFs only. Follow the law and the rules of the targets you test.
- Links and descriptions were compiled manually and may be outdated; please check them.

---

## Русский

Статический сайт, который превращает JSON-файлы из папки `json/` в интерактивный граф: **файл → массивы → записи**. Создан для каталогов инструментов по безопасности и OSINT, но подойдёт для любых данных в этом формате. Работает на GitHub Pages, сборка и сервер не нужны.

### Возможности

- Граф из трёх уровней, у каждого файла свой приглушённый цвет
- Клик по узлу показывает описание, поля, кликабельные ссылки и содержимое
- Интерфейс и описания на русском или английском (Авто / RU / EN, выбор запоминается)
- Поиск по названиям, описаниям и ссылкам, а также по тегам: `tag: cli архив`
- Сворачивание и разворачивание узлов (двойной клик), «Свернуть всё» и «Развернуть всё»
- Ручная расстановка: ветвь следует за родителем, с Shift двигается один узел
- Ползунок расстояния, список всех графов и тегов

### Структура проекта

```
index.html      страница и логика
style.css       стили
json/           файлы с данными (один файл = один граф)
```

### Запуск на GitHub Pages

1. Загрузите файлы в публичный репозиторий.
2. Settings → Pages → *Deploy from a branch* → `main` / `(root)`.
3. Откройте `https://<логин>.github.io/<репозиторий>/`.

Для своего домена добавьте к адресу `?repo=<логин>/<репозиторий>`. Список файлов запрашивается через GitHub API (60 запросов в час с одного IP без авторизации).

### Локальный запуск

```
python -m http.server
```

Затем откройте `http://localhost:8000`. Открытие `index.html` двойным кликом не сработает.

### Формат JSON

Смотрите пример выше: каждый ключ верхнего уровня с массивом (или объектом с `items`) становится ветвью. Дополнительные поля отображаются в таблице «Поля». Шаблон лежит в `example.json` (не кладите его в `json/`).

### Примечания

- Инструменты в каталоге предназначены только для разрешённого тестирования, исследований, лабораторий и CTF. Соблюдайте законы и правила тестируемых систем.
- Ссылки и описания составлены вручную и могут устареть, пожалуйста, проверяйте их.
