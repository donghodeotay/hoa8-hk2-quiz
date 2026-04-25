/* =========================================================================
 * glossary.js — Vietnamese → English chemistry term dictionary.
 * Used by app.js to auto-wrap matching terms with hover-tooltip.
 *
 * Order matters: longer phrases first so they match before shorter ones.
 * Matching is case-insensitive and whole-word (anchored on word boundaries
 * for ASCII letters; for Vietnamese diacritics, the matcher uses lookaround
 * to avoid mid-word hits).
 * ========================================================================= */

window.GLOSSARY = [
  /* ----- Phenomena & laws ----- */
  ["định luật bảo toàn khối lượng", "law of conservation of mass"],
  ["phản ứng hóa hợp",            "combination reaction"],
  ["phản ứng phân hủy",            "decomposition reaction"],
  ["phản ứng oxi hóa - khử",       "redox reaction"],
  ["phản ứng oxi hóa-khử",         "redox reaction"],
  ["phản ứng trao đổi",            "exchange / metathesis reaction"],
  ["phản ứng trung hòa",           "neutralization reaction"],
  ["phản ứng thế",                 "substitution / displacement reaction"],
  ["phản ứng hóa học",             "chemical reaction"],
  ["phương trình hóa học",         "chemical equation"],
  ["hiện tượng hóa học",           "chemical change / chemical phenomenon"],
  ["hiện tượng vật lý",            "physical change"],

  /* ----- Substances & types ----- */
  ["chất phản ứng",      "reactant"],
  ["chất sản phẩm",      "product"],
  ["chất xúc tác",       "catalyst"],
  ["chất khử",           "reducing agent"],
  ["chất oxi hóa",       "oxidizing agent"],
  ["chất tan",           "solute"],
  ["dung môi",           "solvent"],
  ["dung dịch bão hòa",   "saturated solution"],
  ["dung dịch chưa bão hòa", "unsaturated solution"],
  ["dung dịch",          "solution"],
  ["hỗn hợp đồng nhất",   "homogeneous mixture"],
  ["hỗn hợp",            "mixture"],
  ["hợp chất",           "compound"],
  ["đơn chất",           "elementary substance / element"],
  ["nguyên tố",          "element"],
  ["nguyên tử",          "atom"],
  ["phân tử",            "molecule"],
  ["kim loại",           "metal"],
  ["phi kim",            "non-metal"],
  ["khí hiếm",           "noble gas"],
  ["chỉ thị màu",        "indicator"],
  ["quỳ tím",            "litmus paper"],
  ["phenolphtalein",     "phenolphthalein"],

  /* ----- Specific compounds & elements ----- */
  ["oxide acid",         "acidic oxide"],
  ["oxide base",         "basic oxide"],
  ["oxide",              "oxide"],
  ["acid",               "acid"],
  ["base",               "base / alkali"],
  ["muối ăn",            "table salt (NaCl)"],
  ["muối",               "salt"],
  ["nước cất",           "distilled water"],
  ["nước",               "water (H₂O)"],
  ["không khí",          "air"],
  ["oxygen",             "oxygen (O₂)"],
  ["hydrogen",           "hydrogen (H₂)"],
  ["nitrogen",           "nitrogen (N₂)"],
  ["carbon dioxide",     "carbon dioxide (CO₂)"],
  ["sulfur",             "sulfur (S)"],
  ["sulfur dioxide",     "sulfur dioxide (SO₂)"],
  ["phosphorus",         "phosphorus (P)"],
  ["chlorine",           "chlorine (Cl₂)"],
  ["methane",            "methane (CH₄)"],
  ["urea",               "urea — CO(NH₂)₂"],
  ["vôi tôi",            "slaked lime — Ca(OH)₂"],
  ["vôi sống",           "quicklime — CaO"],
  ["amoni nitrat",       "ammonium nitrate — NH₄NO₃"],
  ["superphosphate",     "superphosphate — Ca(H₂PO₄)₂"],

  /* ----- Properties & quantities ----- */
  ["khối lượng mol",     "molar mass"],
  ["khối lượng",         "mass"],
  ["thể tích",           "volume"],
  ["nhiệt độ",           "temperature"],
  ["áp suất",            "pressure"],
  ["độ tan",             "solubility"],
  ["nồng độ phần trăm",  "mass percent (% by mass)"],
  ["nồng độ mol",        "molar concentration / molarity (mol/L)"],
  ["nồng độ",            "concentration"],
  ["pha loãng",          "dilution"],
  ["mol",                "mole"],
  ["điều kiện tiêu chuẩn", "standard conditions"],
  ["đktc",               "standard conditions (STP)"],
  ["tính khử",           "reducing property"],
  ["tính oxi hóa",       "oxidizing property"],

  /* ----- Processes ----- */
  ["sự cháy",            "combustion"],
  ["sự oxi hóa chậm",    "slow oxidation"],
  ["sự oxi hóa",         "oxidation"],
  ["điều chế",           "preparation / production"],
  ["điện phân",          "electrolysis"],
  ["chưng cất phân đoạn", "fractional distillation"],
  ["kết tủa",            "precipitate"],
  ["bay hơi",            "evaporation"],
  ["nóng chảy",          "melting"],
  ["thí nghiệm",         "experiment"],
  ["phòng thí nghiệm",   "laboratory"],
  ["ptn",                "laboratory (PTN)"],

  /* ----- Fertilizers & agronomy ----- */
  ["phân bón hóa học",   "chemical fertilizer"],
  ["phân bón",           "fertilizer"],
  ["phân đạm",           "nitrogen (N) fertilizer"],
  ["phân lân",           "phosphate (P) fertilizer"],
  ["phân kali",          "potassium (K) fertilizer"],
  ["phân vi lượng",      "micronutrient fertilizer"],
  ["phân hữu cơ",        "organic fertilizer"],
  ["phú dưỡng",          "eutrophication"],
  ["độ phì",             "soil fertility"]
];
