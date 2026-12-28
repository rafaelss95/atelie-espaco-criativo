# Interface

These rules cover what the pages of the shop share, such as the header, the order buttons, the motion, and the address of a dialog.

## Screen

The page fills the whole screen of a phone, from the notch to the home bar. A part fixed to an edge adds the safe area of that edge to its own room, and the gutters already add the sides.

The squares behind the pages belong to the body and stay still.

## Header and footer

On a narrow screen the header is one row. The logo sits on the left. The menu, theme switch, Instagram, and WhatsApp sit on the right in that order, centered vertically. Those controls stay visible, do not wrap, and do not overlap.

WhatsApp is a button with words in the header. A small phone has room for the words alone, and the narrowest one for the icon alone. On a wide screen the links have the same room on both sides. No other WhatsApp button floats over the page.

The header shows the logo without the line below the name of the shop, because nobody reads it at that size. The picture of a shared link has room for the whole logo. The icon of the tab and of the phone is the balloon of the logo, filled, because its thin outline fades when it is that small.

The footer has the shop on the left, and the links above the copyright on the right. Where both sides do not fit, the texts sit one below the other. The link to the privacy policy shows a short name, and a screen reader hears the whole one.

The header and the footer change with their own width, measured in `em`, so larger letters change them too. Some browsers enlarge the letters and keep the `em`, so the texts of both also wrap when they do not fit. The logo and the controls of the header use `--header-unit`, which shrinks when a large browser font leaves no room for them.

## Buttons that order

Every button that orders shows the `OrderButtonText` component, so the words are the same everywhere. The WhatsApp icon stands beside them, except in the bar at the foot of a phone and in the header of a small one. A screen reader also hears that the order goes to WhatsApp.

A button that places an order shines when it reaches the screen, on the home page and at the end of the order of an item. The bar at the foot of a phone and the other buttons shine only under the mouse. Nothing shines with reduced motion.

On a phone, a card that ends with a button that places an order has that button as its foot, from edge to edge. On a wide screen the button of the last card of the home page is the foot of the label, and both lean as one piece.

The button that orders in the top of the home page, in its last card, and below the total of an item has larger letters and a larger icon than the one in the header, which is always in sight and stays small. On a low computer screen the one in the top of the home page loses height, never letters.

## Links to WhatsApp

Every link to WhatsApp opens with a message already written, so the shop knows why the visitor came. The text is a required part of `whatsappMeHref`. A link outside an order takes it from `whatsappSiteHref`, and `WhatsappReason` holds the reasons.

The Instagram profile shows `/orcamento`, a short address that opens WhatsApp with a request for a quote. The Worker answers it with a temporary redirect, so the message can change and the link of the profile stays the same.

## Prices

The strike of a former price runs behind its digits, in a color that keeps them readable in both themes.

## Motion

A scene that tells a story starts over each time the visitor comes back to it. That covers the talk of the labels, the children of the questions, the steps of the order, and the capybara that writes. It goes back to the start only when no part of it is on the screen, so nothing changes in sight.

The entrance of a text or of a card happens once, and an open answer stays as it is, because nobody should wait to read again.

## Addresses

The Worker sends every page address that does not exist to the home page. The API and the files keep answering `404`.

Every dialog has an address. Opening it adds a word of its own to the address of the page, as in `?foto` and `?foto=medias`, and closing it takes that part away. A value stands only for a choice inside the dialog, so the first photo has the word alone. `DialogRoute` holds the words, and the `Dialog` component asks for one, so a new dialog names its own. What the visitor types never enters the address.

The back button closes a dialog and stays on the page. Opening adds a step to the history, and every other way to close takes the step back. Another photo inside the dialog changes the address without a step. A dialog that opens from a link gets its step at the first touch, because a browser skips a step that no person asked for.

`HISTORY_STEP_SCRIPT` runs before the router of Astro and asks the page first about each step. Without it the router loads the page again when a dialog closes, and the order loses what the visitor typed.
