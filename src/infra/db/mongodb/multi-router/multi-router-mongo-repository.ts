import { MongoHelper } from '../helpers/mongo-helper'

import { ListMultiRouterRepository } from '../../../../data/protocols/db/multi-router/list-multi-router-repository'
import { MultiRouterModel } from '../../../../domain/models/multi-router'
import { ObjectId } from 'mongodb'

export class MultiRouterMongoRepository implements ListMultiRouterRepository {
  async list (): Promise<MultiRouterModel[]> {
    const elements: any = []

    const filterCollection = await MongoHelper.getCollection('vroom-response')
    const result = filterCollection.find({}).sort('createdAt', -1)

    while (await result.hasNext()) {
      const item = await result.next() as any
      const uploadId = item?.uploadId
      let baseName
      let enviadoPor

      if (uploadId !== undefined) {
        const uploadsCollection = await MongoHelper.getCollection('uploads')
        const uploadResult = uploadsCollection.find({_id: new ObjectId(uploadId)})
        const upload = await uploadResult.next() as any

        baseName = upload?.originalname
        enviadoPor = upload?.createdBy
      }

      elements.push({...item, baseName, enviadoPor})
    }

    return elements
  }

}
