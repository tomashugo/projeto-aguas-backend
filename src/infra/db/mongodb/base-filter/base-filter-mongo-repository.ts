import { ObjectId } from 'mongodb'
import { type LoadBaseFilterByIdRepository } from '../../../../data/protocols/db/base-filter/load-base-filter-by-id-repository'
import { type BaseFilterModel } from '../../../../domain/models/base-filter'
import { MongoHelper } from '../helpers/mongo-helper'

export class BaseFilterMongoRepository implements LoadBaseFilterByIdRepository {
  async load (id: string): Promise<BaseFilterModel | null> {
    const baseFiltersCollection = await MongoHelper.getCollection('base-filters')
    const baseFilter = await baseFiltersCollection.findOne({ filterId: new ObjectId(id) })
    
    return MongoHelper.map(baseFilter)
  }
}
