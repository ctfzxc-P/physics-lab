# Physics Lab / 物理實驗室

A static, bilingual (English + 繁體中文) hub for interactive HKDSE physics simulations. Students pick a book topic, open a lab card, and run the simulation inside the page. You can open it on a laptop, project it in class, or use it on a tablet.

This folder is ready to host for free on GitHub Pages, Netlify, or Cloudflare Pages.

---

## 1. Folder structure / 資料夾結構

```
physics-platform/
  index.html          # Home: topic selector and simulation cards
  sim.html            # Viewer: loads one lab in an iframe
  catalog.json        # The only file you edit when adding a lab
  css/style.css
  js/app.js
  favicon.svg
  README.md
  sims/
    heat-and-gases/   # Labs for 熱和氣體
    force-and-motion/ # 力和運動
    waves/            # 波動
    electricity/      # 電學
    radioactivity/    # 放射性
```

`catalog.json` lists the five book topics and every simulation. The site reads this file when it loads.

---

## 2. How to add a new simulation / 如何新增模擬實驗

Two steps only:

**1. Copy the HTML file** into the folder that matches its book topic, for example:

```
sims/force-and-motion/my-new-lab.html
```

Use a short, clear filename with no spaces (hyphens are fine).

**2. Add one entry** to the `"simulations"` array in `catalog.json`:

```json
{
  "id": "my-new-lab",
  "titleEn": "English title",
  "titleZh": "中文標題",
  "descriptionEn": "One sentence on what the student does in this lab.",
  "descriptionZh": "一句話說明學生在這個實驗中做甚麼。",
  "topic": "force-and-motion",
  "file": "sims/force-and-motion/my-new-lab.html"
}
```

- `id` must be unique (use the same words as the filename if you like).
- `topic` must be one of: `heat-and-gases`, `force-and-motion`, `waves`, `electricity`, `radioactivity`.
- `file` is the path from this folder to your HTML file.

Save the file, reload the site, and the new card appears under that topic. You do not need to edit `index.html` or `js/app.js`.

不要改模擬實驗 HTML 內部的程式或樣式；平台只負責目錄與開啟方式。

---

## 3. Preview locally / 本機預覽

Do not double-click `index.html`. Browsers often block the catalogue file (`catalog.json`) when a page is opened as a local file. Use a simple static server instead.

In a terminal, from this folder, run:

```bash
python3 -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000) in your browser. Press `Ctrl+C` in the terminal when you are finished.

---

## 4. Publish on GitHub Pages / 發布到 GitHub Pages

1. Create a new GitHub repository.
2. Upload **the contents of this folder** as the root of the repository (`index.html` should sit at the top level, not inside another folder).
3. In the repository, go to **Settings → Pages**.
4. Under **Build and deployment**, set **Source** to **Deploy from a branch**, choose your main branch (usually `main` or `master`) and the `/ (root)` folder, then save.
5. After a minute or two, GitHub will show the site URL, for example `https://your-name.github.io/your-repo/`.

The same folder also works on Netlify or Cloudflare Pages: connect the repository and use the root directory, with no build command.

When you add a new lab later, commit the new HTML file and the updated `catalog.json`, then push. The hosted site updates after the next deploy.

---

## Notes / 備註

- Several labs load Chart.js, KaTeX, Tailwind CSS, or web fonts from a CDN. Those experiments need an internet connection.
- Two of the original labs (Latent Heat of Fusion, Calorimetry) are English-only inside the simulation itself. The platform cards still have Traditional Chinese titles and descriptions.
- The language toggle (EN / 繁) and the selected topic are kept when you open a lab and when you return to the list.
