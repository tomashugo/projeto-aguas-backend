import { ObjectId } from 'mongodb'
import { MongoHelper } from '../helpers/mongo-helper'

import { type AddFilterRepository } from '../../../../data/protocols/db/filter/add-filter-repository'
import { type EditFilterRepository } from '../../../../data/protocols/db/filter/edit-filter-repository'
import { type ListFilterRepository } from '../../../../data/protocols/db/filter/list-filter-repository'
import { type LoadFilterByIdRepository } from '../../../../data/protocols/db/filter/load-filter-by-id-repository'
import { type FilterModel } from '../../../../domain/models/filter'
import { type AddFilterModel } from '../../../../domain/usecases/add-filter'
import { DeleteFilterByIdRepository } from '../../../../data/protocols/db/filter/delete-filter-by-id-repository'

export class FilterMongoRepository implements 
  AddFilterRepository, 
  ListFilterRepository, 
  LoadFilterByIdRepository, 
  EditFilterRepository,
  DeleteFilterByIdRepository {

  async delete(id: string): Promise<void> {
    const filterCollection = await MongoHelper.getCollection('filters')
    await filterCollection.deleteOne({_id: new ObjectId(id)})
  }

  async edit (filterData: FilterModel): Promise<FilterModel> {
    const filterCollection = await MongoHelper.getCollection('filters')

    await filterCollection.updateOne({ _id: new ObjectId(filterData.id) }, {
      $set: { qt_coletores: filterData.qt_coletores, qt_notas: filterData.qt_notas, dados_coletores: filterData.dados_coletores, lig_ref: filterData.lig_ref }
    })

    const filter = await this.load(filterData.id)

    return filter as FilterModel
  }

  async load (id: string): Promise<FilterModel | null> {
    const filterCollection = await MongoHelper.getCollection('filters')

    const result = await filterCollection.findOne({ _id: new ObjectId(id) })

    return MongoHelper.map(result)
  }

  async listWithSkip(skip: number): Promise<FilterModel[]> {
    const elements: any = []

    const filterCollection = await MongoHelper.getCollection('filters')
    const result = filterCollection.find({}).sort('createdAt', -1).skip(skip).limit(20) // .limit(20)

    while (await result.hasNext()) {
      const item = await result.next()
      elements.push(item)
    }

    return elements
  }

  async list (): Promise<FilterModel[]> {
    const elements: any = []

    const filterCollection = await MongoHelper.getCollection('filters')
    const result = filterCollection.find({}).sort('createdAt', -1).limit(100)

    while (await result.hasNext()) {
      const item = await result.next()
      elements.push(item)
    }

    return elements
  }

  async add (filterData: AddFilterModel): Promise<FilterModel> {
    console.log(filterData)
    const filterCollection = await MongoHelper.getCollection('filters')
    const result = await filterCollection.insertOne(filterData)
    const id = result.insertedId

    const filter = await filterCollection.findOne({
      _id: id
    })

    return MongoHelper.map(filter)
  }
}
