const Sutra = require('../models/Sutra');
const SubSutra = require('../models/SubSutra');

const sutrasData = [
    {
        sutra_id: "S1",
        title: "Ekadhikena Purvena",
        Sanskrit_name: "एकाधिकेन पूर्वेण",
        meaning: "By one more than the previous one",
        explanation: "This sutra is used for squaring numbers ending in 5, multiplication of numbers where the sum of the last digits is 10, etc.",
        example: "75^2 = (7 * 8) | 25 = 5625",
        category: "Sutra"
    },
    {
        sutra_id: "S2",
        title: "Nikhilam Navatashcaramam Dashatah",
        Sanskrit_name: "निखिलं नवतश्चरमं दशतः",
        meaning: "All from 9 and the last from 10",
        explanation: "Used for multiplication of numbers near bases like 10, 100, 1000.",
        example: "97 * 96 = (97-4) | (3*4) = 93 | 12 = 9312",
        category: "Sutra"
    },
    {
        sutra_id: "S3",
        title: "Urdhva-Tiryagbhyam",
        Sanskrit_name: "ऊर्ध्वतिर्यग्भ्याम्",
        meaning: "Vertically and crosswise",
        explanation: "A general formula for multiplication of any size numbers.",
        example: "12 * 13: 1*1 | (1*3 + 2*1) | 2*3 = 1 | 5 | 6 = 156",
        category: "Sutra"
    },
    {
        sutra_id: "S4",
        title: "Paravartya Yojayet",
        Sanskrit_name: "परावर्त्य योजयेत्",
        meaning: "Transpose and adjust",
        explanation: "Used for division and solving algebraic equations.",
        example: "Division by numbers slightly above the base.",
        category: "Sutra"
    },
    {
        sutra_id: "S5",
        title: "Shunyam Saamyasamuccaye",
        Sanskrit_name: "शून्यं साम्यसमुच्चये",
        meaning: "When the sum is the same, that sum is zero",
        explanation: "Used in solving specific types of algebraic equations.",
        example: "If (x+1) + (x+2) = (x+3) + (x+0), then sum is same.",
        category: "Sutra"
    },
    {
        sutra_id: "S6",
        title: "Anurupyena Shunyamanyat",
        Sanskrit_name: "आनुरूप्ये शून्यमन्यत्",
        meaning: "If one is in ratio, the other is zero",
        explanation: "Used in solving simultaneous equations where coefficients are in ratio.",
        example: "3x + 2y = 18, 9x + 8y = 54. Ratio of x is 1:3.",
        category: "Sutra"
    },
    {
        sutra_id: "S7",
        title: "Sankalana-vyavakalanabhyam",
        Sanskrit_name: "संकलनव्यवकलनाभ्याम्",
        meaning: "By addition and by subtraction",
        explanation: "Used for solving equations where coefficients of x and y are interchanged.",
        example: "45x - 23y = 113, 23x - 45y = 91.",
        category: "Sutra"
    },
    {
        sutra_id: "S8",
        title: "Puranapuranabhyam",
        Sanskrit_name: "पुरणापुरणाभ्याम्",
        meaning: "By the completion or non-completion",
        explanation: "Used in solving algebraic equations and integration.",
        example: "Completing the square method.",
        category: "Sutra"
    },
    {
        sutra_id: "S9",
        title: "Chalana-Kalanabhyam",
        Sanskrit_name: "चलनकलनाभ्याम्",
        meaning: "Differences and Similarities",
        explanation: "Used in calculus and finding square roots of expressions.",
        example: "Factoring quadratic expressions.",
        category: "Sutra"
    },
    {
        sutra_id: "S10",
        title: "Yaavadunam",
        Sanskrit_name: "यावदूनम्",
        meaning: "Whatever the extent of its deficiency",
        explanation: "Used for squaring and cubing numbers near a base.",
        example: "9^2 = (9-1) | 1^2 = 81",
        category: "Sutra"
    },
    {
        sutra_id: "S11",
        title: "Vyashtisamanstih",
        Sanskrit_name: "व्यष्टिसमष्टिः",
        meaning: "Part and Whole",
        explanation: "Used for factorization of quadratic expressions.",
        example: "Breaking down complex factors.",
        category: "Sutra"
    },
    {
        sutra_id: "S12",
        title: "Shesanyankena Charamena",
        Sanskrit_name: "शेषाण्यङ्केन चरमेण",
        meaning: "The remainders by the last digit",
        explanation: "Used in division and finding remainders.",
        example: "Quick remainder calculation.",
        category: "Sutra"
    },
    {
        sutra_id: "S13",
        title: "Sopaantyadvayamantyam",
        Sanskrit_name: "सोपान्त्यद्वयमन्त्यम्",
        meaning: "The ultimate and twice the penultimate",
        explanation: "Used in solving complex algebraic equations.",
        example: "Algebraic identities.",
        category: "Sutra"
    },
    {
        sutra_id: "S14",
        title: "Ekanyunena Purvena",
        Sanskrit_name: "एकन्यूनेन पूर्वेण",
        meaning: "By one less than the previous one",
        explanation: "Used for multiplication by numbers consisting only of 9s.",
        example: "43 * 99 = (43-1) | (99-42) = 4257",
        category: "Sutra"
    },
    {
        sutra_id: "S15",
        title: "Gunitasamuccayah",
        Sanskrit_name: "गुणितसमुच्चयः",
        meaning: "The product of the sum is equal to the sum of the product",
        explanation: "Used for verification of algebraic results.",
        example: "Checking factorization.",
        category: "Sutra"
    },
    {
        sutra_id: "S16",
        title: "Gunakasamuccayah",
        Sanskrit_name: "गुणकसमुच्चयः",
        meaning: "The factors of the sum is equal to the sum of the factors",
        explanation: "Used in algebraic factorizations.",
        example: "Factor sum verification.",
        category: "Sutra"
    }
];

const subSutrasData = [
    {
        sub_sutra_id: "SS1",
        title: "Anurupyena",
        Sanskrit_name: "आनुरूप्येण",
        meaning: "Proportionately",
        explanation: "Derived from the main Sutra, used for multiplication near sub-bases.",
        example: "Multiplication near 50 (sub-base of 100).",
        category: "Sub-Sutra"
    },
    {
        sub_sutra_id: "SS2",
        title: "Sisyate Sesasamjnah",
        Sanskrit_name: "शिष्यते शेषसंज्ञः",
        meaning: "The remainder remains constant",
        explanation: "Used in long division and remainder theory.",
        example: "Finding remainders in complex series.",
        category: "Sub-Sutra"
    },
    {
        sub_sutra_id: "SS3",
        title: "Adyamadyenantyamantyena",
        Sanskrit_name: "आद्यमाद्येनान्त्यमन्त्येन",
        meaning: "The first by the first and the last by the last",
        explanation: "Used in factoring quadratic expressions and multiplication.",
        example: "(ax+b)(cx+d) = acx^2 + (ad+bc)x + bd.",
        category: "Sub-Sutra"
    },
    {
        sub_sutra_id: "SS4",
        title: "Kevalaih Saptakam Gunyat",
        Sanskrit_name: "केबलैः सप्तकं गुण्यात्",
        meaning: "Multiply by 7",
        explanation: "Used in finding remainders and specific multiplication by 7.",
        example: "Divisibility checks for 7.",
        category: "Sub-Sutra"
    },
    {
        sub_sutra_id: "SS5",
        title: "Vestanam",
        Sanskrit_name: "वेष्टनम्",
        meaning: "By osculation",
        explanation: "Used for checking divisibility by prime numbers.",
        example: "Checking if a number is divisible by 13 or 19.",
        category: "Sub-Sutra"
    },
    {
        sub_sutra_id: "SS6",
        title: "Yavadunam Tavadunam",
        Sanskrit_name: "यावदूनं तावदूनम्",
        meaning: "Whatever the deficiency, lessen by that amount",
        explanation: "Used for squaring numbers near a base.",
        example: "8^2 = (8-2) | 2^2 = 64.",
        category: "Sub-Sutra"
    },
    {
        sub_sutra_id: "SS7",
        title: "Yavadunam Tavadunikrtya Vargancha Yojayet",
        Sanskrit_name: "यावदूनं तावदूनीकृत्य वर्गञ्च योजयेत्",
        meaning: "Whatever the deficiency, lessen it by that amount and add the square of the deficiency",
        explanation: "A more detailed version for cubing and squaring.",
        example: "Detailed cubing formula.",
        category: "Sub-Sutra"
    },
    {
        sub_sutra_id: "SS8",
        title: "Antyayordasake'pi",
        Sanskrit_name: "अन्त्ययोर्दशकेऽपि",
        meaning: "Last totaling to 10",
        explanation: "Used when the last digits of numbers add up to 10 and the first digits are same.",
        example: "42 * 48 = (4*5) | (2*8) = 2016.",
        category: "Sub-Sutra"
    },
    {
        sub_sutra_id: "SS9",
        title: "Antyayoreva",
        Sanskrit_name: "अन्त्ययोरेव",
        meaning: "Only the last digits",
        explanation: "Used in finding the last digit of products or squares.",
        example: "Last digit of 123 * 456 is 3*6 = 8.",
        category: "Sub-Sutra"
    },
    {
        sub_sutra_id: "SS10",
        title: "Samuccayagunitah",
        Sanskrit_name: "समुच्चयगुणितः",
        meaning: "The sum of the product equals the product of the sum",
        explanation: "Used for verifying algebraic expansions.",
        example: "Verification of (x+1)(x+2) = x^2 + 3x + 2.",
        category: "Sub-Sutra"
    },
    {
        sub_sutra_id: "SS11",
        title: "Lopanasthapanabhyam",
        Sanskrit_name: "लोपनस्थापनाभ्याम्",
        meaning: "By elimination and retention",
        explanation: "Used in factorization of multi-variable expressions.",
        example: "Factoring ax^2 + bxy + cy^2 + dx + ey + f.",
        category: "Sub-Sutra"
    },
    {
        sub_sutra_id: "SS12",
        title: "Vilokanam",
        Sanskrit_name: "विलोकनम्",
        meaning: "By mere observation",
        explanation: "Mental calculation through visualization and observation.",
        example: "Instant square roots or cube roots.",
        category: "Sub-Sutra"
    },
    {
        sub_sutra_id: "SS13",
        title: "Gunitasamuccayah Samuccayagunitah",
        Sanskrit_name: "गुणितसमुच्चयः समुच्चयगुणितः",
        meaning: "The product of the sum equals the sum of the product",
        explanation: "Used in calculus and advanced algebra verification.",
        example: "Advanced verification techniques.",
        category: "Sub-Sutra"
    }
];

const seedSutras = async () => {
    try {
        const sutraCount = await Sutra.countDocuments();
        if (sutraCount === 0) {
            await Sutra.insertMany(sutrasData);
            console.log("Sutras seeded successfully!");
        }

        const subSutraCount = await SubSutra.countDocuments();
        if (subSutraCount === 0) {
            await SubSutra.insertMany(subSutrasData);
            console.log("Sub-Sutras seeded successfully!");
        }
    } catch (err) {
        console.error("Error seeding sutras:", err);
    }
};

module.exports = seedSutras;
