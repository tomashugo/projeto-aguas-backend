import { ObjectId } from 'mongodb'
import { type ItemCountBaseClientRepository } from '../../../../data/protocols/db/base-client/item-count-base-client-repository'
import { MongoHelper } from '../helpers/mongo-helper'

export class BaseClientsMongoRepository implements ItemCountBaseClientRepository {
  async count (id: string): Promise<number> {
    const baseClientsCollection = await MongoHelper.getCollection('base-clients')
    const aggCursor = baseClientsCollection.aggregate([
      {
        $match: {
          baseId: new ObjectId(
            id
          )
        }
      },
      { $count: 'itemCount' }
    ])

    const itemCount = await aggCursor.next()

    return itemCount?.itemCount
  }
}
