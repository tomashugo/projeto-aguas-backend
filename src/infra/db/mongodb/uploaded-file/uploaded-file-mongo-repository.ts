import { MongoHelper } from "../helpers/mongo-helper";
import { ObjectId } from "mongodb";

import { type AddUploadedFileRepository } from "../../../../data/protocols/db/uploaded-file/add-uploaded-file-repository";
import { type ListUploadedFileRepository } from "../../../../data/protocols/db/uploaded-file/list-uploaded-file-repository";
import { type LoadUploadByIdRepository } from "../../../../data/protocols/db/uploaded-file/load-upload-by-id-repository";
import { type EditUploadedFileRepository } from "../../../../data/protocols/db/uploaded-file/edit-uploaded-file-repository";
import { type UploadedFileModel } from "../../../../domain/models/uploaded-file";
import { type AddUploadedFileModel } from "../../../../domain/usecases/add-upload";

export class UploadedFileMongoRepository
  implements
    AddUploadedFileRepository,
    ListUploadedFileRepository,
    LoadUploadByIdRepository,
    EditUploadedFileRepository
{
  async add(fileData: AddUploadedFileModel): Promise<UploadedFileModel> {
    const uploadCollection = await MongoHelper.getCollection("uploads");
    const result = await uploadCollection.insertOne(fileData as any);
    const id = result.insertedId;

    const upload = await uploadCollection.findOne({
      _id: id,
    });

    return MongoHelper.map(upload);
  }

  async list(): Promise<UploadedFileModel[]> {
    const elements: any = [];

    const uploadCollection = await MongoHelper.getCollection("uploads");
    const result = uploadCollection.find({}).sort("createdAt", -1).limit(20);

    while (await result.hasNext()) {
      const item = await result.next();
      elements.push(item);
    }

    return elements;
  }

  async listWithSkip(skip: number): Promise<UploadedFileModel[]> {
    const elements: any = [];

    const uploadCollection = await MongoHelper.getCollection("uploads");
    const result = uploadCollection
      .find({})
      .sort("createdAt", -1)
      .skip(skip)
      .limit(20);

    while (await result.hasNext()) {
      const item = await result.next();
      elements.push(item);
    }

    return elements;
  }

  async listValid(): Promise<UploadedFileModel[]> {
    const elements: any = [];

    const uploadCollection = await MongoHelper.getCollection("uploads");
    const result = uploadCollection.find({ status: "valid" });

    while (await result.hasNext()) {
      const item = await result.next();
      elements.push(item);
    }
    return elements;
  }

  async loadById(id: string): Promise<UploadedFileModel | null> {
    const uploadCollection = await MongoHelper.getCollection("uploads");
    const upload = await uploadCollection.findOne({ _id: new ObjectId(id) });

    return upload ? MongoHelper.map(upload) : null;
  }

  async edit(uploadData: UploadedFileModel): Promise<UploadedFileModel> {
    const uploadCollection = await MongoHelper.getCollection("uploads");
    const { id, ...updateData } = uploadData;

    const result = await uploadCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );

    if (result.matchedCount === 0) {
      throw new Error("Upload not found");
    }

    const updatedUpload = await uploadCollection.findOne({
      _id: new ObjectId(id),
    });
    return MongoHelper.map(updatedUpload);
  }
}
