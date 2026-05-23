# Festival Fusion

Festival Fusion is a responsive cultural festival website that introduces users to global celebrations, festival trends, sustainability ideas, and a feedback form for sharing festival interests.

The site is designed for users aged 16 and above, with the goal of encouraging curiosity, cultural appreciation, and awareness of how festivals connect communities around the world.

## Pages

- `index.html` - Home page with a hero section, project objective, and interactive flip cards for featured festivals.
- `info.html` - Festival insights page with category filtering, sustainability content, Bootstrap accordions, and modal popups.
- `form.html` - Feedback form page with real-time validation, character count, budget slider, date validation, and success messaging.

## Features

- Responsive navigation bar using Bootstrap.
- Desktop and mobile styles split into separate CSS files.
- Interactive festival flip cards.
- Insight cards that can be filtered by category.
- Accordion section about greener festivals.
- Accessible feedback form with validation messages.
- JavaScript enhancements for filtering, accordion controls, form validation, counters, and status feedback.

## Technologies Used

- HTML5
- CSS3
- JavaScript
- Bootstrap 5
- Google Fonts

## Project Structure

```text
festivalfusion/
|-- index.html
|-- info.html
|-- form.html
|-- desktop.css
|-- mobile.css
|-- script.js
`-- README.md
```

## How to Run

1. Download or clone the project folder.
2. Open `index.html` in a web browser.
3. Use the navigation bar to visit the Festivals and Share pages.

No installation is required because this is a static website. An internet connection is recommended because Bootstrap, Google Fonts, and some images are loaded from external CDNs or URLs.

## Main Festival Content

The website currently features:

- Holi
- Tomorrowland
- Diwali
- Lantern Festival
- Songkran
- Chinese New Year

## JavaScript Functionality

The `script.js` file handles:

- Filtering insight cards on `info.html`.
- Expanding and collapsing sustainability accordion panels.
- Validating the feedback form on `form.html`.
- Updating the budget slider value.
- Updating the message character counter.
- Enabling the "Other" festival input only when selected.
- Showing success and error feedback after form submission.

## Credits

Images and references used in the pages are credited in HTML comments near the related content. Sources include Pexels, Flickr, and Pinterest references listed inside the project files.

## Author

Created by Clarissa Choo for the FED CA2 Festival Fusion project.
