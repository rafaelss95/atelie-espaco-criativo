# Extra

These rules cover the child that a visitor adds to any item, on every page that shows it. [Shop data](shop-data-api.md) says where its price comes from.

The extra is the child as a drawing, with the hair and the uniform of the child. No text calls it a doll.

## On the page of an item

`StudentCheckboxPlace` says how much of the last column the extra takes on a wide screen. On a kit and on a sheet it is a band above the total. The sticker and the keychain have less to choose, so there the extra fills the rest of the column, with its words above two loose labels that lean. The card stays as tall as the one of a kit.

The extra starts as far from its edge as the name of the item from the card. It keeps the same room above, below, and on the right of its parts. A band of labels has round corners and never touches the edges of the card.

On a phone, the price of the extra stands below its box, and both end on the same line. On a wider screen its name, its price, and its box share one line in every item. Where the labels are a band, its words stand in the middle of the height below that line. The band is wider where the order is one column than on a wide screen.

## On the home page

On the home page, the labels of the extra stand side by side on every screen, because the girl asks who the boy is and he answers. Each bubble stands above its child and appears when that child talks. With reduced motion both bubbles show from the start.

The extra is not an item, so its card on the home page leads to the kits. The button in the card says so, and a touch anywhere on the card does the same. From then on every item opens with the extra chosen and its price in the total. The page of an item keeps the last answer of the visitor for the next items, until the tab closes. A visitor who never touches the card finds the extra out of every order.

The extra that came from the card is already chosen when an item shows for the first time. `savedStudentScript` runs inside the page for that, before the other scripts arrive, so no price changes in sight.

## Drawings

The faces of the children on the labels have no mouth. The smile is a picture of its own in `src/assets/label-students/smiles`, and it hides while the child talks, so a new face comes with a new smile.

The labels beside the children are drawn for the sharpest phone, so their words and their school things look as sharp as the children. A change of a label is a new drawing, never an enlarged picture.

The arms and the lower face of the children travel inside the page, from `src/assets/label-students/small`, because each file apart counts in the first load. Keep each one below the size that the build still puts inside the page.

The parts of the extra that move under a finger keep a layer of their own at rest, with `will-change`. Safari repaints the whole card when a layer is born or dies at the tap, and the card flickers.
