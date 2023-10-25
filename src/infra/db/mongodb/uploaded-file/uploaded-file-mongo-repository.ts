import { type AddUploadedFileRepository } from '../../../../data/protocols/db/uploaded-file/add-uploaded-file-repository'
import { type UploadedFileModel } from '../../../../domain/models/uploaded-file'
import { type AddUploadedFileModel } from '../../../../domain/usecases/add-upload'
import { MongoHelper } from '../helpers/mongo-helper'

export class UploadedFileMongoRepository implements AddUploadedFileRepository {
  async add (fileData: AddUploadedFileModel): Promise<UploadedFileModel> {
    const uploadCollection = await MongoHelper.getCollection('uploads')
    const result = await uploadCollection.insertOne(fileData)
    const id = result.insertedId
    
    const upload = await uploadCollection.findOne({
      _id: id
    })

    console.log(upload)

    return MongoHelper.map(upload)
  }
}
