import { MongoHelper } from '../helpers/mongo-helper'

import { type AddFilterRepository } from '../../../../data/protocols/db/filter/add-filter-repository'
import { type FilterModel } from '../../../../domain/models/filter'
import { type AddFilterModel } from '../../../../domain/usecases/add-filter'

export class FilterMongoRepository implements AddFilterRepository {
  async add (filterData: AddFilterModel): Promise<FilterModel> {
    const filterCollection = await MongoHelper.getCollection('filters')
    const result = await filterCollection.insertOne(filterData)
    const id = result.insertedId

    const filter = await filterCollection.findOne({
      _id: id
    })

    return MongoHelper.map(filter)
  }
}
