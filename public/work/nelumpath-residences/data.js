/* Nelumpath Residences: SAMPLE data only. Prices, sizes and availability are invented. */
window.NELUM = (function () {
  var FLOORS = 32, SKY = 20;
  var types = {
    A: { id: "A", name: "Type A", beds: 2, baths: 2, sqft: 1180, basePrice: 68500000,
      rooms: [
        { id: "living", name: "Living and dining", sqft: 380, poly: [[28,39.5],[58.3,39.5],[58.3,78],[28,78]] },
        { id: "kitchen", name: "Kitchen", sqft: 120, poly: [[29.8,7],[41.5,7],[41.5,38.5],[29.8,38.5]] },
        { id: "balcony", name: "Balcony", sqft: 90, poly: [[27.4,80],[76.5,80],[76.5,95.5],[27.4,95.5]] },
        { id: "master", name: "Main bedroom", sqft: 210, poly: [[58.6,53],[75.4,53],[75.4,78],[58.6,78]] },
        { id: "bath1", name: "Main bathroom", sqft: 60, poly: [[65.8,6.6],[75.4,6.6],[75.4,47],[65.8,47]] },
        { id: "bed2", name: "Second bedroom", sqft: 150, poly: [[41.9,6.6],[57.7,6.6],[57.7,38.8],[41.9,38.8]] },
        { id: "bath2", name: "Bathroom", sqft: 45, poly: [[57.9,6.6],[65.5,6.6],[65.5,34],[57.9,34]] }
      ] },
    B: { id: "B", name: "Type B", beds: 3, baths: 2, sqft: 1640, basePrice: 96000000,
      rooms: [
        { id: "living", name: "Living and dining", sqft: 470, poly: [[30.4,57.6],[58.8,57.6],[58.8,72.2],[30.4,72.2]] },
        { id: "kitchen", name: "Kitchen", sqft: 150, poly: [[32.4,34.2],[48.2,34.2],[48.2,56.4],[32.4,56.4]] },
        { id: "balcony", name: "Balcony", sqft: 120, poly: [[30,80.2],[72.6,80.2],[72.6,94.2],[30,94.2]] },
        { id: "master", name: "Main bedroom", sqft: 240, poly: [[60.2,6.8],[74.4,6.8],[74.4,37.6],[60.2,37.6]] },
        { id: "bath1", name: "Main bathroom", sqft: 70, poly: [[59.8,38.6],[74.4,38.6],[74.4,52.6],[59.8,52.6]] },
        { id: "bed2", name: "Second bedroom", sqft: 170, poly: [[34.6,6.8],[49.4,6.8],[49.4,32.4],[34.6,32.4]] },
        { id: "bed3", name: "Third bedroom", sqft: 150, poly: [[59.8,58.2],[74.4,58.2],[74.4,72.2],[59.8,72.2]] },
        { id: "bath2", name: "Bathroom", sqft: 50, poly: [[49.9,6.8],[59.5,6.8],[59.5,32.4],[49.9,32.4]] }
      ] }
  };
  // Deterministic sample availability per floor (no randomness, so screenshots repeat).
  function status(f) {
    if (f === SKY) return "garden";
    if (f <= 2) return "lobby";
    var s = (f * 37) % 10;
    return s < 3 ? "sold" : s < 5 ? "reserved" : "available";
  }
  var floors = [];
  for (var f = 1; f <= FLOORS; f++) {
    var st = status(f);
    floors.push({
      floor: f, status: st,
      units: st === "garden" || st === "lobby" ? [] : [
        { code: f + "A", type: "A", price: Math.round(types.A.basePrice * (1 + (f - 3) * 0.012) / 100000) * 100000, view: f > 12 ? "Lake" : "Garden" },
        { code: f + "B", type: "B", price: Math.round(types.B.basePrice * (1 + (f - 3) * 0.012) / 100000) * 100000, view: f > 12 ? "Lake and city" : "Garden" }
      ]
    });
  }
  return {
    tower: "Nelumpath Residences", developer: "Seyanna Developers", floors: floors, types: types,
    skyFloor: SKY, handover: "Q4 2028 (sample)",
    serviceChargePerSqft: 38, utilitiesEstimate: { A: 21500, B: 28500 },
    whatsapp: "94703727895"
  };
})();

/* Loan maths, pure. Monthly payment for an amortising loan. */
window.NELUM_LOAN = {
  monthly: function (principal, annualRatePct, years) {
    if (!(principal > 0) || !(years > 0) || !(annualRatePct >= 0)) return null;
    var n = Math.round(years * 12), r = annualRatePct / 100 / 12;
    if (r === 0) return principal / n;
    return principal * r / (1 - Math.pow(1 + r, -n));
  },
  lkr: function (v) {
    if (v == null || !isFinite(v)) return "";
    return "Rs " + Math.round(v).toLocaleString("en-LK");
  },
  lkrShort: function (v) {
    if (v >= 1e6) return "Rs " + (v / 1e6).toFixed(1).replace(/\.0$/, "") + "M";
    return this.lkr(v);
  }
};
