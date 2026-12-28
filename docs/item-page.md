# Page of an item

These rules cover the page of every item, with its layout, its prices, its fields, and its order bar. The rules of its photos are in [Photos of an item](item-photos.md), and the ones of the child that adds to the price are in [Extra](extra.md).

## Layout

The picture and the order of an item share one card on every screen, with a line between them. Only that card has an outline, corners, and a background, and neither part moves under the mouse. The extra covers the lines around it, and the order button runs to the edges of the card, so nothing shows between them.

On a wide screen the page of every item shows its picture and its whole order without scrolling, also on a laptop with the Dock in view. On a narrower screen the order is one column and the total comes far below. The top of a tablet or a small laptop keeps the price, and a phone leaves it to the order bar. The bar stays in sight down to the order button below the total, and leaves only while the shopper writes in a field, so it never covers the words above the keyboard.

On a wide screen the card below the name has the picture, the fields, and the choices side by side. The fields stand beside the picture, because the photos show the name. The extra stands right above the total, because it changes the price. The total and the order button run below the fields and the choices, and the total is the only place with the price.

The thumbnails stand right below the photo of every item, in the middle, on every screen. The arrows are in the middle of the height of the photo on a wide screen. On a narrower one they go down, where they cover no name. The titles of the choices have no link beside them. On a wide screen, where the thumbnails are the foot of the card, their row has the height of the total and the order button beside it, so the photo ends at the line above the total.

## Top

Every item has the same top. Its material stands on the right of its name, with its use on the line below. A tablet and a small laptop have the price there, so the material goes below the name. An item with a choice of material names every material there. Below the picture stand only its line and the thumbnails. A narrower screen adds the gift there. The notice of the sheets stands below the fields, except on a small laptop, where it stands below the thumbnails.

The name of a sheet can take more than one line on a phone, so the top of both sheets keeps the room of the longer name and has the same height. The words about the material are short enough to take two lines on a large phone.

## Prices

Where the price is at the top, it ends at the right edge, with the former price above the words before the new one. The total of a phone has the same two prices, and the note of the delivery stands below the name of the total, on a line above the new price, so nobody reads the two together.

On a wide screen the words of the delivery stand beside the name of the total. On the line of the price they read as the price of the delivery.

## Fields and choices

The fields ask for the name, the school, the class, and the theme, in this order, and every one of them can stay empty. An empty field adds no line to the message. From a small laptop up, the school and the class share a line. The gap between two lines of fields leaves room for the title of a field, which stands on its border while the field has text.

The name, the school, and the class of an order start with capital letters on the labels and in the message, whatever the visitor types. `source/order-words.ts` holds the rules. A capital letter that the visitor typed never becomes small, and a class that could be read in two ways stays as typed. The field itself changes only when the visitor leaves it, so the cursor never jumps.

On a wide screen the card of each amount of stickers shows as many stickers. They follow the name, the class, and the school while the visitor types, with the example words of the item until then. A narrower screen does not bring the drawing.

## Order bar

Nothing at the foot of a phone moves while a page opens. The order bar comes with the page, already in its place, and the scripts only take it away. The notice of the cookies opens right above it.

When a press ends the writing in a field, the order bar of a phone comes back after that press, so it never takes a tap meant for what is below it.
