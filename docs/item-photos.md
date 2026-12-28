# Photos of an item

These rules cover the photos of every item, on its page, enlarged, and on its card, and the words of the order on them. [Page of an item](item-page.md) says where the photos stand in the page.

## What each photo shows

Every item shows its own photo first, and then the photos of its uses in the same place. The first use is the whole desk, and each size or thing of the desk has a photo of its own. The desk and the sizes have a name on the photo, and a thing needs none. A finger, the thumbnails below, the arrows of a mouse, and the arrow keys of the enlarged photo pass them. The photos go around, so the last one leads to the first and there is always one before and one after.

The photos of every item follow one pattern. The text of a photo has a name and what it shows. On a kit and on a sheet the name is the measure, and the text tells the things that take it. On the sticker and on the keychain the name is the thing, and the text tells where the item stays on it. Every item has as many things as sizes.

The text of a photo starts with a ball, and the same ball stands on its things in the photo of the desk, where a touch on it brings its photo. `PhotoBadge` draws the letter of a size or the icon of a thing. The ball covers no label. The whole desk comes first. After it the things follow the alphabet, and the sizes go from the small one to the large one. The desk shows the things in that same order, from left to right and from top to bottom.

Every picture of an item says that it is illustrative, on its card, on its page, and enlarged. The `PictureNote` component holds the look, the place, and the text, so the note sits in the lower left corner of every picture. The sticker and the keychain stay whole in every crop of their photos, above the note.

Every photo of an item carries the name of the shop across its middle, on the page and enlarged, so a picture of the screen takes the shop along. `Watermark` draws it with the letters of the logo, white, see-through, and leaning, so nobody takes it for a part of the label. It grows with the photo under a mouse. The sticker and the keychain have a single label, so there the mark crosses the label above the name of the child. The cards, the thumbnails, the gift, and the extra go without it.

On a kit and on a sheet the things wear the labels of that same item, with the art of its first photo. The things that took another art looked like another product. The sheet with several arts uses the one of its front page. The photos of each item stand in `src/assets/label-uses`, in a folder with the name of its picture. The sticker, the keychain, and the home page show the capybara, which is their own art.

Every photo of a use has wood to spare around its things, because its frame changes shape with the screen. The styles of `ItemUsePhoto` hold how much of the picture the things take, and the frame cuts only the wood. A new picture brings its own shares.

## Enlarged photo

A touch on a photo of the page opens it larger, in a dialog that passes the same photos. Closing the dialog leaves the page on the last photo seen. A round button in the lower right corner of the photo of the page says so, and opens it as well. Under a mouse the photo grows and follows it, on the page and in the dialog, and a click on the page still opens the dialog. A line right below the enlarged photo tells the mouse about it. A size chosen in the order leaves the photo of the page as it is.

A photo that grows, under a mouse or between two fingers, brings its largest file. Until then the page asks for a smaller one. A photo that comes while two fingers keep the page grown does the same.

In the dialog two fingers make only the photo grow, around the point between them, and one finger moves it up to its edges. A round button comes in the lower right corner while the photo is grown, and it brings the whole photo back. Another photo and a new visit start whole too. The browser gives a page no way to undo its own zoom, so `PhotoPinch` holds this one inside the photo. A page that was grown before the dialog keeps the fingers for the browser, or the visitor could not shrink it again.

The dialog keeps one height with any order and in every photo, and never scrolls. What each photo shows stands in its head, on the right of the title, and below the title where the dialog is narrow. Each name keeps one line, in the same letter in every item. At its foot stand the same thumbnails of the page, and below them the note that the photo is an example.

The dialog of the photos fills a phone held upright, with the photo from side to side and its text below. A photo with a taller original keeps it in `src/assets/school-labels/portrait`, under the name it has on the page.

## Passing the photos

The photo follows the finger at once and a new swipe never waits for the last one to end, so the script moves the photos and the browser scrolls none of them.

Each corner of the photo on the page holds one thing, on every screen. The number of the photo stands in the upper right corner, and the name of the desk or of the size in the upper left one.

A mouse that rests on a thumbnail brings its photo, on the page and in the dialog, and the chosen photo comes back when the mouse leaves. Only a click chooses. A thumbnail that scrolls under a still mouse brings nothing. The tooltip of a thumbnail has only the size and its measure, or the name of the thing. Everything in a photo wears a label, or belongs with the thing that wears one.

## Words of the order

`source/label-uses.ts` lists the photos of each category, and `source/label-use-places.ts` holds the place of each label in them. The page writes the name, the class, and the school of the order there while the visitor types. A new picture needs new places. A line above the fields says where the words show.

While the order has no words, every photo and every drawn sticker of an item shows the name, the class, and the school of its first photo. The schools of the examples are invented. They are the `example` of `source/lettered-photos`. As soon as one field has text, an empty one shows its own word, such as `Nome`, so an example never mixes with an order.

`source/label-name-areas.json` holds the room of the name, of the class, and of the school on each label, with the colors and the capitals of its art. The photo gives its light to the art, so these colors carry that light too, a little softer than in the art. A new art needs its photos and its areas together. On a pencil only the middle of a small label shows, so all its words stay there.

The school closes the label, below the class, with the font, the color, and the edge of the class. A long school takes two lines where that keeps it larger. The labels of the home page have no place for it. Around a pencil and a bottle the light fades, and `source/label-shades.ts` fades the words with it. In the dark the shade of the photo lies over the words as well, so they never shine more than the art.

The first photo of an item has names of its own. As soon as the order has a name, a class, or a school, every label in that photo shows the words, on the page and in the dialog. An order with no words brings the names of the photo back. Writing never passes the photo that the visitor sees. The faces of the children stay as they are. Each label shows the lines that its art has room for, so the round label of a sheet has no school, and a few labels have the name alone.

The gift of a kit takes the words in the same way, through `OrderPicture`. The labels of the children keep their own names, on every page.

A copy of each of these photos has its names erased, in `src/assets/school-labels/blank`, with the upright photo of a kit in `blank-portrait`. The file of the picture in `source/lettered-photos` holds the size of the drawing, the designs of its labels, the place of each label, and the outline of each sheet with what covers it. The photo may have more pixels than the drawing. A new photo needs its erased copy, its file, and its size in the styles of `PhotoPlane`.

The erased copy loads only when a visitor reaches the name, the school, or the class, and the first photo stays until it arrives. A long name takes the lines that keep it larger, and shrinks before it leaves its room.

## Loading

A frame keeps its place while its photo loads. `PictureLoading` writes on a label until then. The page asks first for the photo on the screen, and for most of the others only when the visitor starts to pass them.

The photo of an item has the same drawing on its page and on its card, where it is small and has no words. The page brings the drawing behind the photo, so it shows before the scripts arrive and a ready photo covers it. It waits a moment to appear, so a photo that is already on the phone never blinks. Off the screen it rests.
