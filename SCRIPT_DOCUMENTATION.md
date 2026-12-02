# How `script.js` works

[`script.js`](./script.js) makes the admissions calculator interactive. It reads the form, checks the values, calculates the points, and updates the page as the user types.

## How it is set up

The page loads this file with `defer`, so the browser runs it after the HTML is ready. It uses built-in browser features only; there is no separate build step or package to install.

At the top, the script finds the form fields and result areas. It also keeps a few lists that tell it:

- how much each exam result counts: Polish `35%`, Mathematics `35%`, and a modern foreign language `30%`;
- which four grades count;
- which extra subject is counted for each profession;
- which grade fields should only be enabled after choosing a profession.

When someone changes the form, the script checks the values, updates the points, and refreshes the result card.

## Functions

### `przelaczMotyw()`

Clicking the sun/moon button switches between light and dark mode. The script updates the page theme, changes the icon and button’s screen-reader label, and updates the browser’s theme color. The page starts in light mode, and the choice resets when the page is reloaded.

### `formatujPunkty(wartosc)`

Formats a score for display using Polish number formatting, with no more than one decimal place. It changes how the number looks, not its value.

### `czyNieprawidlowaLiczba(pole, minimum, maksimum, tylkoCalkowite = false)`

Checks a number field. It rejects values that cannot be read as numbers or fall outside the allowed range. When `tylkoCalkowite` is `true`, it also rejects decimals. An empty field is treated as incomplete rather than invalid.

Exam results must be between `0` and `100`. Competition points must be whole numbers between `0` and `18`.

### `obliczPunktyEgzaminu()`

Checks the three exam fields and applies their weights. It returns the exam subtotal when all three values are present and valid. If a value is missing or invalid, it returns `null`. It also marks invalid fields for assistive technology.

### `aktualizujKomunikatEgzaminu()`

Looks for any valid exam result below `30%`. If it finds one, it shows the red message below the exam fields; otherwise, it hides the message.

This only displays a warning. It does not stop someone from using the calculator or submitting data.

### `obliczPunktyZaOceny()`

Adds up the points from the four selected grades. The HTML options already contain the points for each grade, so this function simply adds those values. If a grade is missing, it returns `null`.

### `aktualizujPolaOcenZawodowych()`

Shows the correct extra subject after someone chooses a profession. It also updates that subject’s label and enables the extra grade fields. If no profession is selected, those fields are hidden and disabled.

### `obliczPunktyZaOsiagniecia()`

Adds achievement points:

- Honors certificate: `7` points
- Volunteering: `3` points
- Competition points: up to `18`

The function rejects missing or invalid competition points and caps the achievement subtotal at `28`.

### `aktualizujWynik()`

This is the main update function. It refreshes the exam warning and calculates the exam, grade, and achievement subtotals. It then updates the breakdown and calls either `pokazBrakWyniku()` or `pokazWynik()`.

### `pokazBrakWyniku()`

Shows a dash instead of a total, checks whether any exam or competition values are invalid, and displays the right status message. It also resets the progress bar.

### `pokazWynik(sumaWszystkichPunktow)`

Displays the calculated total and its success message, removes the error and placeholder styles, and updates the progress bar.

### `ograniczWartoscDoMaksimum(pole)`

If a number field goes above its HTML `max`, this function changes it to the maximum. It does not change values below the minimum.

## Form event handlers

### `obsluzWprowadzanieDanych(zdarzenie)`

Runs while someone edits the form. It applies the maximum limit to the changed field and refreshes the warning and score.

### `obsluzZmianeDanych(zdarzenie)`

Refreshes the score after a field changes. When the profession changes, it also clears the previous extra-subject grade and updates the profession-specific fields.

### `obsluzResetFormularza()`

Waits until the browser has reset the form, then restores the correct profession fields and refreshes the results.

## On page load

At the end of the file, `aktualizujPolaOcenZawodowych()` sets the initial state of the profession fields. `aktualizujWynik()` then prepares the initial score and status display.
