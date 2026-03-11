import Joi from "joi"

export const uploadDocumentValidation = Joi.object({

    fileName: Joi.string().required(),
    content: Joi.string().required()

})

export const aiQueryValidation = Joi.object({

    question: Joi.string().min(5).required()

})