# Admin guide

Open **/admin** and log in. Use the **Locale** switch (top right, English / বাংলা) to edit the Bangla text. An empty Bangla field shows the English text.

## 1. Change a price

**Pages → Home → Content → block "Sectors and prices"**. Open a sector and change the price per katha (in lakh), the years or the status, then **Publish changes**. The price table, the calculator and the sector pages use the same numbers. Also change the date of the price list (texts on the page "Plots and prices").

## 2. Edit a page

**Pages → choose the page → Content**. Every part of the page is a block. Drag to change the order, open one to edit it, **Add Block** for a new one.
- In headings a new line is a new line, and `*word*` is red.
- **SEO** tab: title and description for Google.
- The slug of Home must stay `home`; the sector pages must keep their slugs.

## 3. Write a blog article

**Posts → Create New**: title, hero picture, text, SEO, publish. Then switch the Locale to বাংলা and write the Bangla title and text. The list is at `/blog`.

## 4. Menu and footer

**Website → Header**: menu items. An item with **sub items** unfolds a panel; a sub item can have a short text and a picture. **Website → Footer**: columns, head office, links at the bottom. Click **Save**; the website changes at once.

## 5. Messages from visitors (leads)

**Form Submissions**. "Site visit request" and "Contact message" are the two forms. Under **Forms** you can change labels and add fields, but keep the two titles: the website finds the forms by title.

## 6. Leadership and agents

**Pages → Leadership → block "Team"**: add, remove or move people (photo, name, role, short text). Agents: **Pages → Authorized agents**.

## 7. Brochure and maps

**Pages → Brochure and maps**: replace the pictures in the "files" blocks. Visitors can open them large and download them.

## 8. Password

`npm run user:password` sets a new password for an admin user.
