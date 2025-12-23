import axios from "axios";
import env from "../../../main/config/env";
import {
  type GeocodeAddress,
  type GeocodeAddressModel,
  type GeocodeAddressResult,
} from "../../../domain/usecases/geocode-address";

export class GoogleGeocodeAddress implements GeocodeAddress {
  async geocode(
    model: GeocodeAddressModel
  ): Promise<GeocodeAddressResult> {
    const { logradouro, numero, complemento, bairro, cep, cidade, estado } =
      model;

    // Monta o endereço completo
    const addressParts: string[] = [];
    addressParts.push(logradouro);
    addressParts.push(numero);
    if (complemento) {
      addressParts.push(complemento);
    }
    addressParts.push(bairro);
    addressParts.push(cidade);
    addressParts.push(estado);
    addressParts.push(cep);
    addressParts.push("Brasil");

    const fullAddress = addressParts.filter((part) => part).join(", ");

    try {
      const response = await axios.get(
        "https://maps.googleapis.com/maps/api/geocode/json",
        {
          params: {
            address: fullAddress,
            key: env.geocodingApiKey,
          },
        }
      );

      if (response.data.status === "ZERO_RESULTS") {
        throw new Error("Endereço não encontrado");
      }

      if (response.data.status !== "OK") {
        throw new Error(
          `Erro na API do Google: ${response.data.status} - ${response.data.error_message || ""}`
        );
      }

      if (
        !response.data.results ||
        response.data.results.length === 0
      ) {
        throw new Error("Nenhum resultado encontrado");
      }

      const location = response.data.results[0].geometry.location;

      return {
        latitude: location.lat,
        longitude: location.lng,
      };
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(
          `Erro ao chamar API do Google: ${error.message} - ${JSON.stringify(
            error.response?.data
          )}`
        );
      }
      throw error;
    }
  }
}

