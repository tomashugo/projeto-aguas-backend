import { LoadConfigRepository } from "../../../../data/protocols/db/config/config";
import { ConfigModel } from "../../../../domain/models/config";
import { MongoHelper } from "../helpers/mongo-helper";

export class ConfigMongoRepository implements LoadConfigRepository {
    async load(configName: string): Promise<ConfigModel | null> {
        const configCollection = await MongoHelper.getCollection(configName)
        const configFilter = await configCollection.find({ })
        return new Promise((resolve) => resolve(null))
    }
}