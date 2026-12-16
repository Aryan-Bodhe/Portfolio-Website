---
title: Flight pricing model
summary: "When to book a US flight, worked out from a public Kaggle dataset of Expedia fares (31 GB) with PySpark, statistical tests and a fare model."
order: 2
start: 2026-01-01
end: 2026-04-01
team: Team of five, a course project at IIT Hyderabad
stack: [Python, PySpark, Parquet, scikit-learn, XGBoost, LightGBM, CatBoost]
repo: https://github.com/Aryan-Bodhe/Expedia-Flight-Pricing-Analysis
art: routes
shots:
  - src: ../../assets/shots/flight-all-routes.png
    alt: "A dark map of the United States crossed by thin teal lines between airports. A panel on the left lists the map’s layers: all routes, top hubs, top routes, airline airports, haul types, layover hubs, fare against average and cabin class."
    caption: "The interactive map with every route in the dataset drawn."
  - src: ../../assets/shots/flight-long-haul.png
    alt: "The same map with only the long routes drawn, in red, most of them crossing the country from coast to coast."
    caption: "The haul-type layer, set to routes over 1,500 miles."
---

## The question
How are US domestic flights priced, and when should you book? We worked from Expedia’s flight prices dataset on Kaggle: 31&nbsp;GB of raw CSV.

## The pipeline
- A PySpark job processes all 31&nbsp;GB, unpacks the nested flight-segment fields into features and stores the result as Parquet.
- From that we drew a clean 1&nbsp;GB sample of economy fares, 821,337 rows, for modelling.
- An Extended Isolation Forest removed the 2% of fares most out of line with their context, which improved model fit by nearly&nbsp;10%.
- The features include the month as a sine and a cosine, so December sits next to January; each airport encoded by its average fares over time; and combined features such as demand pressure and the cost of a long layover.

## What the data says
- **Book four to six weeks out.** Fares are lowest 29–42 days before departure. Booking in the final week costs 9.4% more, about $31 a ticket, which OLS regression confirms.
- **Non-stop isn’t always dearer.** On 85.6% of routes, direct and connecting flights cost the same, statistically. The other 14.4%, mostly busy business routes, carry a premium of about&nbsp;$34.

## The model
Non-linear models beat linear regression by a wide margin: flight data is full of features that move together and errors that vary with price.

| Model | Test R² | Test RMSE |
|---|---|---|
| Random forest | 0.77 | $82.94 |
| XGBoost | 0.74 | $87.73 |
| LightGBM | 0.72 | $92.07 |
| CatBoost | 0.72 | $91.75 |
| Elastic net (linear) | 0.55 | $116.72 |

## The map
An interactive web app shows the routes, the layover hubs, how fares differ by cabin, and where each airline flies. The routes in this page’s artwork are drawn from its airport data.
