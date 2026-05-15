const Joi = require('joi');

const categoryOptions = [
    "Rooms",
    "Beachfront",
    "Cabins",
    "Amazing pools",
    "Mansions",
    "Tiny homes",
    "Islands",
    "National parks",
    "Skiing",
];

module.exports.listingSchema = Joi.object({
    listing : Joi.object({
        title: Joi.string().required(),
        description : Joi.string().required(),
        location: Joi.string().required(),
        country : Joi.string().required(),
        price: Joi.number().required().min(0),
        category: Joi.string().valid(...categoryOptions).required(),
        image: Joi.alternatives().try(
            Joi.string().allow("", null),
            Joi.object({
                url: Joi.string().allow("", null),
                filename: Joi.string().allow("", null)
            })
        )
    }).required()
});

module.exports.reviewSchema = Joi.object({
    review : Joi.object({
        rating: Joi.number().required().min(1).max(5),
        comment: Joi.string().allow("", null).optional()
    }).required()
});
