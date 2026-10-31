import { Schema } from 'mongoose';
const CatalogOverrideSchema = new Schema({
    itemId: { type: String, required: true, unique: true },
    name: { type: String, trim: true },
    price: { type: Number, min: 0 },
    description: { type: String },
    category: { type: String, trim: true },
    homeSection: { type: String },
    photos: { type: [String], default: undefined },
    visible: { type: Boolean },
    removed: { type: Boolean },
    dbIndex: { type: Number, required: true, default: 0 },
}, { minimize: true });
export function getCatalogOverrideModel(connection) {
    if (connection.models.CatalogOverride) {
        return connection.models.CatalogOverride;
    }
    return connection.model('CatalogOverride', CatalogOverrideSchema);
}
