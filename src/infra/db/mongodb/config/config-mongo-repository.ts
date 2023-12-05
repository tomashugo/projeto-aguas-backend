import { LoadConfigRepository } from "../../../../data/protocols/db/config/config";
import { ConfigModel } from "../../../../domain/models/config";
import { MongoHelper } from "../helpers/mongo-helper";

export class ConfigMongoRepository implements LoadConfigRepository {
    async load(configName: string): Promise<ConfigModel[] | null> {
        let elements: any = []

        const configCollection = await MongoHelper.getCollection(configName)
        const result = await configCollection.find({ })

        while (await result.hasNext()) {
            const item = await result.next()
            elements.push(item)
        }

        return elements
    }
}