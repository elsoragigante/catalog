# Catalog

Your collections and wish lists, in a web page that runs from this folder.

![The Games collection as a shelf of box art, with the other collections and lists down the side](screenshots/games.jpg)

<table>
<tr>
<td width="50%" valign="top"><a href="screenshots/systems.jpg"><img src="screenshots/systems.jpg" alt="Games in groups, one tile for each system, with a fan of covers on each"></a><br><b>Group by</b> system, series, genre, decade and more</td>
<td width="50%" valign="top"><a href="screenshots/movies.jpg"><img src="screenshots/movies.jpg" alt="Movie posters on a dark background"></a><br>Movies and TV, in <b>Midnight</b>, one of six color themes</td>
</tr>
<tr>
<td width="50%" valign="top"><a href="screenshots/manga.jpg"><img src="screenshots/manga.jpg" alt="Details of the manga Vagabond, with a numbered button for each of its 37 volumes"></a><br><b>Details</b>, with a button for each volume you own or still need</td>
<td width="50%" valign="top"><a href="screenshots/list.jpg"><img src="screenshots/list.jpg" alt="A list called JRPGs to beat, with check boxes and notes"></a><br><b>Lists</b> for anything, with check-offs and notes</td>
</tr>
<tr>
<td width="50%" valign="top"><a href="screenshots/pick.jpg"><img src="screenshots/pick.jpg" alt="A window that has picked Jurassic Park from the movies owned"></a><br><b>Pick something for me</b>, when you can’t decide</td>
<td width="50%" valign="top"><a href="screenshots/stats.jpg"><img src="screenshots/stats.jpg" alt="Totals, a ring chart of games by system, and bars for each collection"></a><br><b>Statistics</b> for everything, or for one collection</td>
</tr>
</table>

The pictures show a made-up collection. Click one to see it larger. Covers and posters belong to their owners.

**To open it:** double-click `index.html`. Keep the whole folder together, and keep it in one place.

**Where your data is:** in the browser you open it with, on this computer. Another browser starts empty until you restore a backup there. Clearing that browser's website data erases it, so use **Back up** (or Cmd+S) and keep the file somewhere safe. The backup has your items, notes and lists. It does not have your images or your keys.

**Your images:** Settings has **Download images**. It gives you a `Catalog images` folder (unzip it if your browser has not), with a folder inside for each collection and files named by title. Download it again after adding covers, and put it in place of the old one. After restoring a backup in a new browser, press **Choose your images folder** to bring the covers back. Leave the `catalog-images.json` file in there, because it says which item each image belongs to. Backups made before this still have their images inside, and still restore them.

**To update to a newer copy without losing anything:**

1. In the Catalog, press **Back up** and keep that file. In Settings, press **Download images** and keep that too.
2. Close the Catalog. Put the new `Catalog` folder where the old one was, with the same name, and choose Replace.
3. Open `index.html` as before, in the same browser. Your items are still there.
4. If anything is missing, go to Settings, Restore a backup, and choose the file from step 1, then your images folder. Your keys are not in it, so paste those again.

**Looking things up:** CDs, books, game guides, anime and manga need no key. For games, get a free key from RAWG. Games RAWG does not have are found in the box art lists that come with the app, with only a title, system and cover. For movies and TV, get one from TMDB. Paste them in Settings, where there are links to both. Offline mode, also in Settings, turns all of this off.

**Tokusatsu:** Kamen Rider, Super Sentai, Ultraman, Godzilla and the rest have their own collection, with movies, TV shows and box sets. It uses the TMDB key too. The main TV shows are also built in, so those are found without a key, only without covers. The franchise and studio are worked out from the title, and Edit can correct them. To bring over discs you already added to Movies and TV, open Tokusatsu, then the … menu, then Move from Movies and TV.

**Series:** Group by Series, or a series chosen in Filter, puts games in series order, across all your systems. Anywhere else, titles go from A to Z. The Catalog works this out from the title. To correct one, press Edit and change Series or Place in the series.

**Grouping and views:** Group by puts a collection under its artists, directors, authors, systems and so on. Tiles shows covers, List shows the table. Each collection remembers both choices. Inside an open group you can group again, such as SNES and then by genre. Statistics is at the bottom of the side bar.

**Filters and the … menu:** Filter has a menu for everything in Group by, such as system, series and genre, along with finished or not, movies or TV, and items missing details. The number beside each choice is how many items it would show with your other filters on. What is on shows under the bar, with an × to remove it. The … menu has Pick something for me, Print and Export to Excel.

**Tidying up:** Settings counts the items that are missing a year, maker or genre, and Show them lists them. Delete asks first. If you choose Never ask again, Settings can turn the question back on.

**Shortcuts:** `/` search, Cmd+S back up, Cmd+Z undo, Shift+Cmd+Z redo.

## For later changes

Plain HTML, CSS and JavaScript. No build step and nothing to install.

- `js/core.js`: the collections, the data, saving, undo, and the "you already own this" check
- `js/icons.js`: the symbols and the drawn covers
- `mac-icon.png`: the icon for a Mac alias to `index.html`. To use it, copy the picture in Preview, then paste it over the small icon in the alias's Get Info window
- `js/pics.js`: pictures (kept in IndexedDB, 400 pixels at most)
- `js/sources.js`: the lookups
- `js/editions.js`: DVD and Blu-ray sets it knows by heart. Add a line to teach it another
- `js/series.js`: the game series it knows by heart, and the order in them. Add a line to teach it another
- `js/art.js` and `js/boxart/`: the picture choices, and the names of the free game covers
- `js/toku.js`: the tokusatsu franchises and TV shows it knows by heart. Add a line to teach it another
- `js/groups.js`: what each collection can be grouped and filtered by
- `js/xlsx.js`: writes Excel files and zip files
- `js/out.js`: backups, the images folder, exports and the printed page
- `js/app.js`: the screens
- `screenshots/`: the pictures in this README. The app does not use them

The data is saved under `theCatalog.data` with a version number, currently 5. Data and backups from versions 1 to 4 open as they are. It has an empty `collections` list, ready for collections you add yourself later. Newer data is refused by an older copy of the app.

The typeface is Instrument Sans, under the SIL Open Font License (`fonts/LICENSE.txt`).
