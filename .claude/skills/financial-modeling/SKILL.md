---
name: financial-modeling
description: "Model agency finances: cost of delivery, margin per client, capacity, cash flow, client lifetime value, churn, staffing scenarios and break-even."
metadata:
  roster-id: K31
---

# Financial modeling & unit economics

Background: `docs/07-hiring-and-costs.md`.

## Core model
- **Revenue**: clients × average monthly fee (+ one-off projects).
- **Delivery cost per client**: Σ(role hours × loaded hourly cost) + tools + freelancers + AI/compute.
- **Loaded cost**: base salary × 1.2–1.3.
- **Gross margin**: (revenue − delivery cost) / revenue. Target 50–65%. Delivery labor at or below 35–45% of the fee.
- **Overhead**: leadership, sales, admin, software, rent. Target net margin ~15–25%.
- **LTV** = average monthly fee × gross margin × average lifetime in months. **CAC** = sales and marketing spend / new clients. Target LTV:CAC ≥ 3.
- **Churn**: monthly lost clients / starting clients. Average lifetime ≈ 1/churn.

## Scenarios
Lean start (founder + freelancers), small core (4–5 FTE), two pods (8+ FTE plus shared specialists). Show monthly revenue, cost, margin, cash and break-even client count.

## Cash flow
Bill retainers in advance. Ask for a deposit on projects (30–50%). Use net-15 or net-30 terms. Keep a cash buffer of 3+ months of overhead.

## Output
Assumptions table (sources, "verify before use" flags) → model table → sensitivity analysis (fee ±20%, churn ±50%, utilization) → recommendation.
