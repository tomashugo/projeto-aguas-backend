import { GoogleGeocodeAddress } from "../../../data/usecases/geocode-address/google-geocode-address";
import { LogMongoRepository } from "../../../infra/db/mongodb/log/log-mongo-repository";
import { GeocodeAddressController } from "../../../presentation/controllers/geocode/geocode-address-controller";
import { LogControllerDecorator } from "../../decorators/log-controller-decorator";
import { makeGeocodeValidation } from "./geocode-validation-factory";
import { type Controller } from "../../../presentation/protocols";

export const makeGeocodeAddressController = (): Controller => {
  const googleGeocodeAddress = new GoogleGeocodeAddress();
  const geocodeAddressController = new GeocodeAddressController(
    googleGeocodeAddress,
    makeGeocodeValidation()
  );
  const logMongoRepository = new LogMongoRepository();
  return new LogControllerDecorator(
    geocodeAddressController,
    logMongoRepository
  );
};

