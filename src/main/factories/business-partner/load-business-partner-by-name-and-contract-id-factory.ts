import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { BusinessPartnerPostgresqlRepository } from "../../../infra/db/postgresql/business-partner/business-partner-postgresql-repository";
import { LoadBusinessPartnerByNameAndContractIdController } from "../../../presentation/controllers/business-partner/load-business-partner-by-name-and-contract-id-controller";
import { DbLoadBusinessPartnerByNameAndContractId } from "../../../data/usecases/load-business-partner/db-load-business-partner-by-name-and-contract-id";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";
import { type Controller } from "../../../presentation/protocols";

export const makeLoadBusinessPartnerByNameAndContractIdController =
  (): Controller => {
    const businessPartnerPostgresqlRepository =
      new BusinessPartnerPostgresqlRepository();
    const dbLoadBusinessPartnerByNameAndContractId =
      new DbLoadBusinessPartnerByNameAndContractId(
        businessPartnerPostgresqlRepository
      );
    const loadBusinessPartnerByNameAndContractIdController =
      new LoadBusinessPartnerByNameAndContractIdController(
        dbLoadBusinessPartnerByNameAndContractId
      );
    const logMongoRepository = new LogMongoRepository();
    return new LogControllerDecorator(
      loadBusinessPartnerByNameAndContractIdController,
      logMongoRepository
    );
  };
