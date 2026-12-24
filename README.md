# Mural de Platinas

![GitHub repo size](https://img.shields.io/github/repo-size/NathanCarvalhodaCunha/Mural_de_Platinas?style=for-the-badge)
![GitHub language count](https://img.shields.io/github/languages/count/NathanCarvalhodaCunha/Mural_de_Platinas?style=for-the-badge)
![GitHub forks](https://img.shields.io/github/forks/NathanCarvalhodaCunha/Mural_de_Platinas?style=for-the-badge)
![GitHub open issues](https://img.shields.io/github/issues/NathanCarvalhodaCunha/Mural_de_Platinas?style=for-the-badge)
![GitHub open pull requests](https://img.shields.io/github/issues-pr/NathanCarvalhodaCunha/Mural_de_Platinas?style=for-the-badge)

<img src=".github/preview.png" alt="The wall on a computer, with the profile, the totals and the game covers, next to a phone showing the page of one platinum">

> A wall with every game I got 100% of the achievements in, with the look of my Steam profile. This is the part everyone sees. I add and edit the platinums from a private panel, which is another project.

🔗 **Live:** [muraldeplatinas.vercel.app](https://muraldeplatinas.vercel.app)

## ✅ Features

- [x] Every platinum with its date, play time, achievements and how many of them are rare (less than 10% of players have them)
- [x] A page for each game: what I thought of it, the path to the platinum day by day, the rarest achievement and the whole list with icon, date and percentage of players
- [x] Five ways to sort the wall (showcase, newest, rarest, most hours, A to Z) and a filter by year
- [x] Records: most hours, fastest, most achievements and the first of all
- [x] Name, phrase, avatar, frame, background and showcase order come from the Steam profile and follow it when it changes
- [x] Links show the right game and cover on WhatsApp and Discord
- [x] Works on phones, with the keyboard, and respects the reduced motion setting

**Read-only and fast**

- [x] There is nothing to edit here: no database, no sign-in and no password in this project
- [x] The server sends each page with the data already inside, and Vercel keeps it ready close to the visitor
- [x] When a platinum changes, the panel says so and the pages are made again right away. Vercel signs who is calling (OIDC), so the two projects share no secret
- [x] Strict security headers, and what I write never becomes code on the page

## 🛠 Technologies

![CSS](https://img.shields.io/badge/CSS-663399?style=for-the-badge&logo=css&logoColor=white) ![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black) ![Node.js](https://img.shields.io/badge/Node.js-5FA04E?style=for-the-badge&logo=nodedotjs&logoColor=white) ![Preact](https://img.shields.io/badge/Preact-673AB8?style=for-the-badge&logo=preact&logoColor=white) ![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

## 💻 Prerequisites

Before you begin, make sure you have:

- [Node.js](https://nodejs.org/) 22 or newer, with npm
- [Git](https://git-scm.com/) installed

## 🚀 Installing Mural de Platinas

To install Mural de Platinas, follow these steps:

Linux and macOS:

```bash
git clone https://github.com/NathanCarvalhodaCunha/Mural_de_Platinas.git
cd Mural_de_Platinas
npm install
```

Windows:

```powershell
git clone https://github.com/NathanCarvalhodaCunha/Mural_de_Platinas.git
cd Mural_de_Platinas
npm install
```

## ☕ Using Mural de Platinas

To use Mural de Platinas, follow these steps:

```bash
npm run dev
```

Open `http://localhost:5200`. It works right away with the platinums in `dados/exemplo.json`.

To make a wall of your own, change these:

| To change | Edit |
| --- | --- |
| The platinums and the profile | `dados/exemplo.json`, or set `FONTE` to an address that answers `/api/mural` and `/api/platina?id=` in the same shape |
| The link to the Steam profile | `comum/site.js` |
| What counts as rare | `LIMITE_DE_RARA` in `comum/contas.js` |
| Colors | The variables at the top of `src/estilo/base.css` |

To run the tests:

```bash
npm test
```

They need no internet.

To publish, import the repository on Vercel. The settings it accepts are explained in `.env.exemplo`, and none of them is required. Every push to `main` publishes a new version.

## 📁 Project structure

```
├── api/          # what Vercel runs: the pages, their data and the notice that something changed
├── servidor/     # where the platinums come from, how a page is written, who can say something changed
├── comum/        # dates and sums used by the server and the browser
├── src/
│   ├── mural/    # the wall, the page of each platinum and the path chart
│   ├── pecas/    # small pieces: covers, icons, top bar, page changes
│   └── estilo/   # CSS
├── publico/      # font, icon and link preview image
├── dados/        # the platinums used on your computer
├── scripts/      # local server and build
└── testes/
```

## 📫 Contributing to Mural de Platinas

To contribute to Mural de Platinas, follow these steps:

1. Fork this repository.
2. Create a branch: `git checkout -b <branch_name>`.
3. Make your changes and commit them: `git commit -m '<commit_message>'`
4. Push to the original branch: `git push origin <branch_name>`
5. Create the pull request.

Alternatively, see the GitHub documentation on [creating a pull request](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/creating-a-pull-request).

## 🤝 Contributors

<table>
  <tr>
    <td align="center">
      <a href="https://github.com/NathanCarvalhodaCunha" title="Nathan Carvalho da Cunha on GitHub">
        <img src="https://github.com/NathanCarvalhodaCunha.png" width="100" alt="Nathan Carvalho da Cunha's GitHub photo"/><br>
        <sub>
          <b>Nathan Carvalho da Cunha</b>
        </sub>
      </a>
    </td>
  </tr>
</table>

Game names, covers and achievements belong to their owners and come from public Steam pages. This project is not affiliated with Valve. The font is Ubuntu Sans, under the [Ubuntu Font Licence](publico/fontes/LICENCA-ubuntu-sans.txt).
