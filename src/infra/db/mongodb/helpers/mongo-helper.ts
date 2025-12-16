import {
  MongoClient,
  type Db,
  type Collection,
  ServerApiVersion,
} from "mongodb";

export const MongoHelper = new (class {
  private client: MongoClient | null = null;
  private db: Db | null = null;
  private uri: string | null = null;
  connected: boolean = false;

  async connect(uri: string): Promise<void> {
    this.uri = uri;
    if (this.client) return;

    this.client = new MongoClient(uri, {
      // boas práticas com servarApi v1
      serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
      },
      // pool & robustez
      maxPoolSize: 50,
      minPoolSize: 1,
      retryWrites: true,
      connectTimeoutMS: 10_000,
      socketTimeoutMS: 45_000,
    });

    await this.client.connect();
    this.db = this.client.db();

    // log básico de saúde
    try {
      await this.db.admin().command({ ping: 1 });
      console.log("MongoDB ping ok");
    } catch (error) {
      console.error("MongoDB ping falhou", error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    if (this.client) {
      await this.client.close();
      this.client = null;
      this.db = null;
    }
  }

  async getCollection(name: string): Promise<Collection<Document>> {
    if (!this.client) {
      await this.connect(this.uri as string);
    }
    if (!this.client) {
      throw new Error('MongoDB connection failed');
    }
    return this.client.db().collection(name);
  }

  map(collection: any): any {
    if (!collection) return null;
    const { _id, ...collectionWithoutId } = collection;
    return Object.assign({}, collectionWithoutId, { id: _id.toString() });
  }
})();
