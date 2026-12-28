# Home page

These rules cover the sections of the home page. The card of the child is in [Extra](extra.md), and what the home page shares with the other pages is in [Interface](interface.md).

Each section of the home page has an icon of its own, a drawing of what the section shows. No other section repeats it.

## First screen

On a wide screen the top of the home page fits the first screen, down to the promises below the order button. On a low screen the title, the gaps, and the pictures of the kits shrink, and the texts of the kits stay whole.

On a wide screen the button that orders in the top of the home page is as wide as the kits in the middle, and the button that asks a question is as wide as the children above it. On a phone both go from side to side.

## Cards of the items

On the home page, the words that say what a label is for take two lines on every screen.

On a card, the words before the new price stand on its line, below the former price.

## Sizes

Each label size of the home page has the icon that enlarges a photo beside its measure, and a touch anywhere on its line, or on its label in the pile, opens the photo of that size in the same dialog as the page of a kit. The whole desk and the other sizes are one step away. The home page has no order, so the labels show the example words of the page and no text asks for a name. The photos load only after the touch.

`SchoolSupplies` cuts the supplies of each size from one picture, and a new picture keeps equal parts.

## Story

On a phone held upright, the title and the photo of the story card stay still while its words slide over them. The paper of the words is solid, so nothing shows behind the letters. The arm and the hand of the owner show whole, inside the card and above the words. On any other screen the photo stands apart from the words.

## Questions

An FAQ item reacts to hover and keyboard focus.

The address of the shop in an answer is a link that searches for the same words on Google Maps. The page itself has no map.

## Label at the end

The label at the end of the home page has live words on the paper, and the capybara writes the name of a child there, one letter at a time, and erases it to write it again. `source/written-name.ts` holds the strokes of each letter in the order of a hand, and the pencil follows them, so another name needs the strokes of its new letters.

On a phone the paper of that label is as wide as the words of the card and stands between the title and the words. On a wide screen it stands on the right of both. The label leans on every screen, and its paper has no stitches.

The capybara is made of parts, and `src/scripts/capybara-figure.ts` holds the place of each joint in the pixels of the drawing. A new drawing of a part needs a new joint there and the same place in the `Capybara` component. The small parts travel inside the page, from `src/assets/capybara/small`. With reduced motion the capybara rests beside a whole name.
