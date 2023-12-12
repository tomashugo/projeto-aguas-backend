import { MongoHelper } from '../helpers/mongo-helper'

import { type AddUploadedFileRepository } from '../../../../data/protocols/db/uploaded-file/add-uploaded-file-repository'
import { type ListUploadedFileRepository } from '../../../../data/protocols/db/uploaded-file/list-uploaded-file-repository'
import { type UploadedFileModel } from '../../../../domain/models/uploaded-file'
import { type AddUploadedFileModel } from '../../../../domain/usecases/add-upload'

export class UploadedFileMongoRepository implements AddUploadedFileRepository, ListUploadedFileRepository {
  async add (fileData: AddUploadedFileModel): Promise<UploadedFileModel> {
    console.log(fileData)
    const uploadCollection = await MongoHelper.getCollection('uploads')
    const result = await uploadCollection.insertOne(fileData)
    const id = result.insertedId

    const upload = await uploadCollection.findOne({
      _id: id
    })

    return MongoHelper.map(upload)
  }

  async list (): Promise<UploadedFileModel[]> {
    const elements: any = []

    const uploadCollection = await MongoHelper.getCollection('uploads')
    const result = uploadCollection.find({}).sort('createdAt', -1).limit(20)

    while (await result.hasNext()) {
      const item = await result.next()
      elements.push(item)
    }
    
    return elements
  }

  async listWithSkip (skip: number): Promise<UploadedFileModel[]> {
    const elements: any = []

    const uploadCollection = await MongoHelper.getCollection('uploads')
    const result = uploadCollection.find({}).sort('createdAt', -1).skip(skip).limit(20)

    while (await result.hasNext()) {
      const item = await result.next()
      elements.push(item)
    }

    return elements
  }

  async listValid (): Promise<UploadedFileModel[]> {
    const elements: any = []

    const uploadCollection = await MongoHelper.getCollection('uploads')
    const result = uploadCollection.find({ status: 'valid' })

    while (await result.hasNext()) {
      const item = await result.next()
      elements.push(item)
    }
    return elements
  }
}
