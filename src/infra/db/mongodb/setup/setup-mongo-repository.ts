import { LoadSetupRepository } from "../../../../data/protocols/db/setup/load-setup-repository";
import { SetupModel } from "../../../../domain/models/setup";
import { MongoHelper } from "../helpers/mongo-helper";

export class SetupMongoRepository implements LoadSetupRepository {
    async load(): Promise<SetupModel[] | null> {
        let elements: any = []

        const configCollection = await MongoHelper.getCollection('setup')
        const result = await configCollection.find({ })

        while (await result.hasNext()) {
            const item = await result.next()
            elements.push(item)
        }

        return elements
    }
}