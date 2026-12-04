# Open questions

Values here show "unconfirmed" or "Ask trainer" in the app until answered. Do not change numbers
in `src/content/` without the farmer/trainer's answer.

## From the spec

1. **Calf milk rule** – whiteboard 4 L/day vs 1 L per 10 kg body weight. (`calf.json` → `milk_rules`, both unconfirmed)
2. **Ecomin and NutriPro doses** in the notebook – per batch or per cow? (not in content yet)
3. **Calf starter 200 g item** – gram husk or bran? (`calf.json` → `starter_recipe_10kg`, unconfirmed)
4. **Post-calving 10-day jaggery-spice mix** – ingredients? (`remedies.json` R17, unconfirmed)
5. **Lumpy skin external paste herbs** (not in content yet)
6. **"7:3" ratio** in the notebook – green-to-dry fodder? (not in content yet)
7. **Adult deworming** – every 3 months or 2–3 times a year? (`vaccines.json` → `deworming.adult`, unconfirmed)
8. **HS/BQ first vaccine** – 4 months (trainer) or 6 months (NDDB)? (`vaccines.json` hs_bq, unconfirmed)
9. **Current milk price** – ₹37–40 cash vs ₹42 in the trainer's economics. App default is ₹37 (editable in Settings).
10. **App name and branding** – permission to use the Akshayakalpa name or logo. The app currently uses
    "Hainu Saathi" and no logo; Akshayakalpa appears only as a source and in contacts.

## Found while building phase 1

11. **TMR stage boundary** – mid is "116–215" and late is "215–345": which stage is day 215? (`tmr.json`, `breeding.json`)
12. **Drying-off timing** – `drying_off.json` says start at 6.5–7 months pregnant (≈198–213 days after AI), but the
    rules use AI + 228 days (7.5 months after AI). Which day should the "Start drying off" task use?
13. **Drying-off days 1–7 feed steps** – oil cake `[1.5, 1, 0.5, 0]`, maize `[2, 1, 0.5, 0]`, dry fodder `[3, 4, 4, 4]`
    are 4 steps over 7 days. Which days does each step cover? (marked unconfirmed)
14. **Poisoning remedy (R22) vs the general rule** – R22 gives 200 ml of liquid every 2 h, but the general rule says
    "never pour liquid down the throat". How should the liquid be given?
15. **Remedy R21** is missing from the notes (R20 → R22). Was it dropped on purpose?
16. **Glossary** – the spec points to the Kannada–English glossary in the notes doc (≈75 terms), which was not
    provided. `glossary.json` is empty until it is.
17. **Contact "Shivaprasad (fellowship)"** – the name was unclear in the notes; marked unconfirmed.

## Found while building phase 3

18. **Concentrate rule vs the ration table** – the rule says oil cake + maize ≈ 0.4 kg per litre of milk, but the
    early-stage ration gives 9 kg for 25–26 L (rule: 10–10.4 kg), mid gives 7 kg for 18–20 L (rule: 7.2–8 kg).
    The TMR calculator shows the gap when a milk figure is entered. Which should the farmer follow?
19. **Calf deworming days** – the calving rule says first deworming at day 7; the age rule says every 15 days from
    birth to 3 months (days 15, 30, 45, 60, 75). The app shows both, so doses fall on day 7 and day 15. Is that right,
    or should it be day 7, then every 15 days after that (22, 37, …)?
20. **FMD booster** – `vaccines.json` says a booster 1 month after the first dose; the spec's task rules don't list it.
    The calf planner includes it (at 5 months). Confirm with the vet.
21. **Days per month** – the TMR monthly cost and silage sizer use 30 days per month (from the spec's formula).
