# Coding standards

These rules apply to every change in this repository. They are the rules no tool checks, so a reviewer looks for them by hand. The rules that tools enforce are linked under [Automatic rules](#automatic-rules).

The [coding standards of the toolkit](https://github.com/rafaelss95/toolkit/blob/main/docs/coding-standards.md) apply here as well. This file adds the rules of the shop.

## Copy

Text shown to shoppers is Brazilian Portuguese and lives in `source/copy.ts`. Everything else is American English.

A list of things that take a label is in the plural, in a button and in a sentence, such as `Garrafas` and `Ideal para colas, réguas, borrachas`.

Shop-managed content such as feedback, label texts, and prices comes from the migrations and the D1 API. Public route files in `src/pages` stay Portuguese.

## Components

Options that exclude each other are one enum with a default, never a boolean for each. The size of a button is `ButtonSize`, so no button asks to be compact and large at once.

A component takes at most one boolean, for a yes or no that stands on its own, such as `shouldShineOnArrival`. The toolkit counts them, and a person tells whether one of them is really a look and belongs in an enum.

A component says what it is on the screen. When the web already has a word for it, as in `Chip`, `Dialog`, `TextField`, or `Tooltip`, the component takes that word.

A visitor selects in two ways. `RadioGroup` holds the `RadioButton` of each option when one of them is always on, and `RadioLook` says whether the chosen one shows a check or a filled card. `Checkbox` turns one thing on or off. No other component draws a selection of its own.

## Style sheets

Titles use DynaPuff and texts use Nunito. The files in `src/assets/fonts` hold only the Latin letters, the digits, and the punctuation of the shop, so a page loads faster. A text that needs another character needs a new cut of the font. The licenses are in `docs/font-licenses`.

The name and the class on a label use Chewy, in every item, in every photo, and in the draft of the home page, through the class `label-words`. The schools use it too, drawn in the photos. Nothing else uses it.

A value that repeats is a token in `src/styles/tokens.css`. A look that components share, such as the letters of a title or a bubble, is a class in `src/styles/shared.css`, and the component keeps only what is its own. A shared keyframe lives in `src/styles/motion.css`.

## Shop

Name files, folders, and images in English. Keep the route files in `src/pages` in Portuguese.

Do not use a retired Pages host. The WhatsApp number, the delivery area, the time zone, and every address of the shop live in `source/shop.ts`, and no text or script writes them again. The official address of the site is `shop.website`, and nothing else repeats it. A preview shares its own picture, from an address made of its branch and `shop.workerHost`, so its link shows the picture before the site is published.

Do not keep draft experiments in the repository.

The Worker sends every page address that does not exist to the home page. The API and the files keep answering `404`.

Each school label has its own address under `/catalogo`. Its text, price, and options come from the `school_labels` table. The `material_kind` of a label says what it is made of, and stays empty where the shopper chooses the material. An extra that adds to the price of any label comes from `school_label_extras`. The build reads the migrations, so a change of a label is a new migration and a new publication.

The production time of each label comes from `school_label_production_times`, in business days. A label has one row for each quantity where its time changes, and the row of one unit is required. The quantity counts how many of the item an order takes, not the labels inside it. The pages offer no quantity yet, so they read only the row of one unit.

The page of an item tells its own production time. The home page tells the shortest and the longest, or a single time when every item takes the same.

Serve `public/favicon.ico`.

Every picture of an item says that it is illustrative, on its card, on its page, and enlarged. The `PictureNote` component holds the look, the place, and the text, so the note sits in the lower right corner of every picture. The sticker and the keychain stay whole in every crop of their photos, above the note.

Every item shows its own photo first, and then the photos of its uses in the same place. The first use is the whole desk, and each size or thing of the desk has a photo of its own. The desk and the sizes have a name on the photo, and a thing needs none. A finger, the thumbnails below, the arrows of a mouse, and the arrow keys of the enlarged photo pass them. The photos go around, so the last one leads to the first and there is always one before and one after.

The photo follows the finger at once and a new swipe never waits for the last one to end, so the script moves the photos and the browser scrolls none of them.

`source/label-uses.ts` lists the photos of each category, and `source/label-use-places.ts` holds the place of each label in them. The page writes the name and the class of the order there while the visitor types. A new picture needs new places. An empty field keeps its own word on the labels, so the class stays there after the name comes, and a line above the fields says where the words show.

The label at the end of the home page has live words on the paper, and the capybara writes the name of a child there, one letter at a time, and erases it to write it again. `source/written-name.ts` holds the strokes of each letter in the order of a hand, and the pencil follows them, so another name needs the strokes of its new letters.

On a phone the paper of that label is as wide as the words of the card and stands between the title and the words. On a wide screen it stands on the right of both. The label leans on every screen, and its paper has no stitches.

The capybara is made of parts, and `src/scripts/capybara-figure.ts` holds the place of each joint in the pixels of the drawing. A new drawing of a part needs a new joint there and the same place in the `Capybara` component. The small parts travel inside the page, from `src/assets/capybara/small`. With reduced motion the capybara rests beside a whole name.

Every photo of a use has wood to spare around its things, because its frame changes shape with the screen. The styles of `LabelUsePhoto` hold how much of the picture the things take, and the frame cuts only the wood. A new picture brings its own shares.

A touch on a photo of the page opens it larger, in a dialog that passes the same photos. Closing the dialog leaves the page on the last photo seen. Under a mouse the photo grows and follows it, on the page and in the dialog, and a click on the page still opens the dialog. A line right below each photo says so, with other words for a finger on the page, and the photo has no tooltip. A size chosen in the order leaves the photo of the page as it is.

A corner of the photo on the page tells its number, on every screen. A mouse that rests on a thumbnail brings its photo, on the page and in the dialog, and the chosen photo comes back when the mouse leaves. Only a click chooses. A thumbnail that scrolls under a still mouse brings nothing. The tooltip of a thumbnail has only the size and its measure, or the name of the thing. Everything in a photo wears a label, or belongs with the thing that wears one.

Every photo of an item carries the name of the shop across its middle, on the page and enlarged, so a picture of the screen takes the shop along. `PhotoMark` draws it with the letters of the logo, white, see-through, and leaning, so nobody takes it for a part of the label. It grows with the photo under a mouse. The sticker and the keychain have a single label, so there the mark crosses the label above the name of the child. The cards, the thumbnails, the gift, and the extra go without it.

The first photo of an item has names of its own. As soon as the order has a name or a class, every label in that photo shows the words, on the page and in the dialog, and an empty field shows its own word. An order with no words brings the names of the photo back. Writing never passes the photo that the visitor sees. The faces of the children stay as they are, and so do the schools, which are invented.

The gift of a kit takes the words in the same way, through `OrderPicture`. The labels of the children keep their own names, on every page.

A copy of each of these photos has its names erased, in `src/assets/school-labels/blank`, with the upright photo of a kit in `blank-portrait`. The file of the picture in `source/lettered-photos` holds the size of the drawing, the designs of its labels, the place of each label, and the outline of each sheet with what covers it. The photo may have more pixels than the drawing. A new photo needs its erased copy, its file, and its size in the styles of `PhotoPlane`.

The erased copy loads only when a visitor reaches the name or the class, and the first photo stays until it arrives. A long name takes the lines that keep it larger, and shrinks before it leaves its room.

The photos of every item follow one pattern. The text of a photo has a name and what it shows. On a kit and on a sheet the name is the measure, and the text tells the things that take it. On the sticker and on the keychain the name is the thing, and the text tells where the item stays on it. Every item has as many things as sizes.

The text of a photo starts with a ball, and the same ball stands on its things in the photo of the desk, where a touch on it brings its photo. `LabelBadge` draws the letter of a size or the icon of a thing. The ball covers no label. The whole desk comes first. After it the things follow the alphabet, and the sizes go from the small one to the large one. The desk shows the things in that same order, from left to right and from top to bottom.

The dialog keeps one height with any order and in every photo, and never scrolls. What each photo shows stands in its head, on the right of the title, and below the title where the dialog is narrow. Each name keeps one line, in the same letter in every item. At its foot stand the same thumbnails of the page, and below them the note that the photo is an example.

A frame keeps its place while its photo loads. `PictureLoading` writes on a label until then. The page asks first for the photo on the screen, and for most of the others only when the visitor starts to pass them.

Every dialog has an address. Opening it adds a word of its own to the address of the page, as in `?foto` and `?foto=medias`, and closing it takes that part away. A value stands only for a choice inside the dialog, so the first photo has the word alone. `DialogRoute` holds the words, and the `Dialog` component asks for one, so a new dialog names its own. What the visitor types never enters the address.

The back button closes a dialog and stays on the page. Opening adds a step to the history, and every other way to close takes the step back. Another photo inside the dialog changes the address without a step. A dialog that opens from a link gets its step at the first touch, because a browser skips a step that no person asked for.

`HISTORY_STEP_SCRIPT` runs before the router of Astro and asks the page first about each step. Without it the router loads the page again when a dialog closes, and the order loses what the visitor typed.

The photo of an item has the same drawing on its page and on its card, where it is small and has no words. The page brings the drawing behind the photo, so it shows before the scripts arrive and a ready photo covers it. It waits a moment to appear, so a photo that is already on the phone never blinks. Off the screen it rests.

Each label size of the home page has a magnifier beside its measure, and a touch anywhere on its line, or on its label in the pile, opens the photo of that size in the same dialog as the page of a kit. The whole desk and the other sizes are one step away. The home page has no order, so the labels show the words of the empty fields and no text asks for a name. The photos load only after the touch.

`LabelSupplies` cuts the supplies of each size from one picture, and a new picture keeps equal parts.

The dialog of the photos fills a phone held upright, with the photo from side to side and its text below. A photo with a taller original keeps it in `src/assets/school-labels/portrait`, under the name it has on the page.

The squares behind the pages belong to the body and stay still.

Image file names do not contain `atelie`. The share image is `back-to-school-share.jpg`.

Keep the theme and the page scripts working across route navigation. Avoid a theme flash.

Controls that expose a tooltip use `pointer-events: none` on the tooltip layer. Keep the hover target under the pointer while the tooltip is visible. A tooltip answers to the mouse and never to a finger, because a touch would only make it blink.

A button that places an order shines when it reaches the screen, on the home page and at the end of the order of an item. The bar at the foot of a phone and the other buttons shine only under the mouse. Nothing shines with reduced motion.

On a phone, a card that ends with a button that places an order has that button as its foot, from edge to edge. On a wide screen the button of the last card of the home page is the foot of the label, and both lean as one piece.

The button that orders in the top of the home page, in its last card, and below the total of an item has larger letters and a larger icon than the one in the header, which is always in sight and stays small. On a low computer screen the one in the top of the home page loses height, never letters.

On a wide screen the button that orders in the top of the home page is as wide as the kits in the middle, and the button that asks a question is as wide as the children above it. On a phone both go from side to side.

An FAQ item reacts to hover and keyboard focus.

The address of the shop in an answer is a link that searches for the same words on Google Maps. The page itself has no map.

On a narrow screen the header is one row. The logo sits on the left. The menu, theme switch, Instagram, and WhatsApp sit on the right in that order, centered vertically. Those controls stay visible, do not wrap, and do not overlap.

Every link to WhatsApp opens with a message already written, so the shop knows why the visitor came. The text is a required part of `whatsappMeHref`. A link outside an order takes it from `whatsappSiteHref`, and `WhatsappReason` holds the reasons.

WhatsApp is a button with words in the header. A small phone has room for the words alone, and the narrowest one for the icon alone. On a wide screen the links have the same room on both sides. No other WhatsApp button floats over the page.

The footer has the shop on the left, and the links above the copyright on the right. Where both sides do not fit, the texts sit one below the other. The link to the privacy policy shows a short name, and a screen reader hears the whole one.

The header and the footer change with their own width, measured in `em`, so larger letters change them too. Some browsers enlarge the letters and keep the `em`, so the texts of both also wrap when they do not fit. The logo and the controls of the header use `--header-unit`, which shrinks when a large browser font leaves no room for them.

Every button that orders shows the `OrderButtonText` component, so the words are the same everywhere. The WhatsApp icon stands beside them, except in the bar at the foot of a phone and in the header of a small one. A screen reader also hears that the order goes to WhatsApp.

On a wide screen the top of the home page fits the first screen, down to the promises below the order button. On a low screen the title, the gaps, and the pictures of the kits shrink, and the texts of the kits stay whole.

The picture and the order of an item share one card on every screen, with a line between them. Only that card has an outline, corners, and a background, and neither part moves under the mouse. The extra covers the lines around it, and the order button runs to the edges of the card, so nothing shows between them.

The thumbnails stand right below the photo of every item and its line, in the middle, on every screen. The arrows are in the middle of the height of the photo on a wide screen. On a narrower one they go down, where they cover no name. The titles of the choices have no link beside them. On a wide screen, where the thumbnails are the foot of the card, their row has the height of the order button beside it, and the photo ends at the line above the total.

On a wide screen the page of every item shows its picture and its whole order without scrolling, also on a laptop with the Dock in view. On a narrower screen the order is one column and the total comes far below. The top of a tablet or a small laptop keeps the price, and a phone leaves it to the order bar. The bar stays in sight down to the order button below the total, and leaves only while the shopper writes in a field, so it never covers the words above the keyboard.

Nothing at the foot of a phone moves while a page opens. The order bar comes with the page, already in its place, and the scripts only take it away. The notice of the cookies opens right above it.

On a wide screen the card below the name has the picture, the fields, and the choices side by side. The fields stand beside the picture, because the photos show the name. The extra stands right above the total, because it changes the price. The total and the order button run below the fields and the choices, and the total is the only place with the price.

When a press ends the writing in a field, the order bar of a phone comes back after that press, so it never takes a tap meant for what is below it.

Every item has the same top. Its material stands on the right of its name, with its use on the line below. A tablet and a small laptop have the price there, so the material goes below the name. An item with a choice of material names every material there. Below the picture stand only its line and the thumbnails. A narrower screen adds the gift there. The notice of the sheets stands below the fields, except on a small laptop, where it stands below the thumbnails.

Where the price is at the top, it ends at the right edge, with the former price above the words before the new one. The total of a phone has the same two prices, and the note of the delivery stands below the name of the total, on a line above the new price, so nobody reads the two together.

The name of a sheet can take more than one line on a phone, so the top of both sheets keeps the room of the longer name and has the same height. The words about the material are short enough to take two lines on a large phone.

The extra is the child as a drawing, with the hair and the uniform of the child. No text calls it a doll.

`StudentCheckboxPlace` says how much of the last column the extra takes on a wide screen. On a kit and on a sheet it is a band above the total. The sticker and the keychain have less to choose, so there the extra fills the rest of the column, with its words above two loose labels that lean. The card stays as tall as the one of a kit.

The extra starts as far from its edge as the name of the item from the card. It keeps the same room above, below, and on the right of its parts. A band of labels has round corners and never touches the edges of the card.

On a phone, the price of the extra stands below its box, and both end on the same line. On a wider screen its name, its price, and its box share one line in every item. Where the labels are a band, its words stand in the middle of the height below that line. The band is wider where the order is one column than on a wide screen.

On a wide screen the card of each amount of stickers shows as many stickers. They follow the name and the class while the visitor types, with the words of the empty fields until then. A narrower screen does not bring the drawing.

The name and the class of an order start with capital letters on the labels and in the message, whatever the visitor types. `source/order-words.ts` holds the rules. A capital letter that the visitor typed never becomes small, and a class that could be read in two ways stays as typed. The field itself changes only when the visitor leaves it, so the cursor never jumps.

On the home page, the labels of the extra stand side by side on every screen, because the girl asks who the boy is and he answers. Each bubble stands above its child and appears when that child talks. With reduced motion both bubbles show from the start.

The extra is not an item, so its card on the home page leads to the kits. The button in the card says so, and a touch anywhere on the card does the same. From then on every item opens with the extra chosen and its price in the total. The page of an item keeps the last answer of the visitor for the next items, until the tab closes. A visitor who never touches the card finds the extra out of every order.

The extra that came from the card is already chosen when an item shows for the first time. `savedStudentScript` runs inside the page for that, before the other scripts arrive, so no price changes in sight.

A scene that tells a story starts over each time the visitor comes back to it. That covers the talk of the labels, the children of the questions, the steps of the order, and the capybara that writes. It goes back to the start only when no part of it is on the screen, so nothing changes in sight.

The entrance of a text or of a card happens once, and an open answer stays as it is, because nobody should wait to read again.

The faces of the children on the labels have no mouth. The smile is a picture of its own in `src/assets/label-students/smiles`, and it hides while the child talks, so a new face comes with a new smile.

The labels beside the children are drawn for the sharpest phone, so their words and their school things look as sharp as the children. A change of a label is a new drawing, never an enlarged picture.

The arms and the lower face of the children travel inside the page, from `src/assets/label-students/small`, because each file apart counts in the first load. Keep each one below the size that the build still puts inside the page.

The parts of the extra that move under a finger keep a layer of their own at rest, with `will-change`. Safari repaints the whole card when a layer is born or dies at the tap, and the card flickers.

Each section of the home page has an icon of its own, a drawing of what the section shows. No other section repeats it.

On the home page, the words that say what a label is for take two lines on every screen.

On a phone held upright, the title and the photo of the story card stay still while its words slide over them. The paper of the words is solid, so nothing shows behind the letters. The arm and the hand of the owner show whole, inside the card and above the words. On any other screen the photo stands apart from the words.

On a card, the words before the new price stand on its line, below the former price.

On a wide screen the words of the delivery stand beside the name of the total. On the line of the price they read as the price of the delivery.

The strike of a former price runs behind its digits, in a color that keeps them readable in both themes.

The page fills the whole screen of a phone, from the notch to the home bar. A part fixed to an edge adds the safe area of that edge to its own room, and the gutters already add the sides.

## Verification

Run `pnpm run check` before handing off a change. It runs the unit tests and `toolkit check`.

When the site changes, also run `pnpm run test:browser`. For a reported UI regression, add a Playwright test that reproduces the behavior. After changing visible layout or interaction, look at the affected page in a browser at the relevant width, in both themes when shared styles change.

## Dependencies

Install with pnpm and commit `pnpm-lock.yaml`.

## Automatic rules

Tools enforce every other rule. The [toolkit](https://github.com/rafaelss95/toolkit) holds them, and these files bring them into the repository.

<!-- sort:automatic-rules -->

- [Testing in the toolkit](https://github.com/rafaelss95/toolkit/blob/main/docs/testing.md) lists every check and the rule it enforces
- [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) runs the checks of the toolkit on each pull request, with the title check and the secret scan
- [`.oxlintrc.json`](../.oxlintrc.json) extends the lint of the toolkit and turns no rule off
- [`.stylelintrc.json`](../.stylelintrc.json) extends the style rules of the toolkit
- [`package.json`](../package.json) runs `toolkit check` and writes the Git hooks with `toolkit hooks`

<!-- /sort:automatic-rules -->
