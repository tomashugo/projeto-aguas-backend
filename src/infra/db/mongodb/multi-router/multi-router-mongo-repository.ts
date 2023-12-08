import { MongoHelper } from '../helpers/mongo-helper'

import { ListMultiRouterRepository } from '../../../../data/protocols/db/multi-router/list-multi-router-repository'
import { MultiRouterModel } from '../../../../domain/models/multi-router'

export class MultiRouterMongoRepository implements ListMultiRouterRepository {
  async list (): Promise<MultiRouterModel[]> {
    const elements: any = []

    const filterCollection = await MongoHelper.getCollection('vroom-response')
    const result = filterCollection.find({}).sort('createdAt', -1)

    while (await result.hasNext()) {
      const item = await result.next()
      elements.push(item)
    }

    return elements
  }

}
