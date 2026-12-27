// the outfits the pictures and the numbers are made with (ids: features/clothes/data.js)
module.exports = {
    // (the whole uniform of every job: stage.js makes the pieces, with the roles' own ids and colours)
    ...Object.fromEntries(Object.entries(require("./jobs.js")).map(([k, j]) => ["job_" + k, { ...(j.top ? { top: j.top[0] } : {}), ...(j.skirt ? { skirt: j.skirt[0] } : {}), ...(j.shoes ? { shoes: j.shoes[0] } : {}), acc: "u_" + k }])),
    own: {}, club: { top: "mw_sweater", skirt: "mw_tennis", shoes: "mw_sneakers", tights: "lk_tights", acc: "mw_headband" }, puffer: { top: "mw_turtle", skirt: "lk_black", shoes: "mw_sneakers", tights: "lk_tights", outer: "mw_puffer", acc: "mw_coffee" },
    blush: { top: "mw_turtle", skirt: "mw_satin", shoes: "mw_flats", tights: "lk_tights", acc: "mw_itbag" }, camel: { top: "mw_turtle", skirt: "mw_satin", shoes: "jfk_slippers", tights: "lk_tights", outer: "mw_camel", acc: "mw_shades" },
    vort: { top: "lk_blouse", skirt: "lk_navy", shoes: "lk_shoes", tights: "lk_tights", outer: "lk_cardigan", acc: "lk_pearls" }, robe: { top: "lk_blouse", skirt: "lk_navy", shoes: "jfk_slippers", tights: "lk_nude", outer: "lk_robe" },
    gelt: { top: "jfk_silk", skirt: "jfk_midi", shoes: "jfk_slippers", tights: "jfk_tights", acc: "jfk_bag" }, trench: { top: "jfk_silk", skirt: "jfk_midi", shoes: "jfk_slippers", tights: "jfk_tights", outer: "jfk_trench", acc: "jfk_shades" }, navycoat: { top: "lk_blouse", skirt: "lk_navy", shoes: "lk_shoes", tights: "lk_tights", outer: "lk_coat", acc: "jfk_wrap" },
};
Object.assign(module.exports, {          // (ci/outfits: the new cuts, as a girl would wear them)
    bagel: { top: "mj_tee", skirt: "mj_jeans", shoes: "mw_sneakers" }, wide: { top: "mj_ribtee", skirt: "mj_wide", shoes: "mw_sneakers", outer: "mj_denimjacket" }, office: { top: "mj_tee", skirt: "mj_trousers", shoes: "jfk_slippers", outer: "mj_blazer" },
    kilt: { top: "mj_hoodie", skirt: "mj_kilt", shoes: "mj_boots" }, farm: { top: "mj_tee", skirt: "mj_overalls", shoes: "mj_boots" }, denim: { top: "mj_ribtee", skirt: "mj_denimskirt", shoes: "mw_sneakers", tights: "lk_nude" },
});
