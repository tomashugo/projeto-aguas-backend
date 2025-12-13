import { prisma } from "../helpers/prisma-client";
import { type TeamModel } from "../../../../domain/models/team";
import { type CreateTeamModel } from "../../../../domain/usecases/create-team";
import { type CreateTeamRepository } from "../../../../data/protocols/db/team/create-team-repository";
import { type ListTeamRepository } from "../../../../data/protocols/db/team/list-team-repository";
import { type LoadTeamRepository } from "../../../../data/protocols/db/team/load-team-repository";
import { type EditTeamRepository } from "../../../../data/protocols/db/team/edit-team-repository";

export class TeamPostgresqlRepository
  implements
    CreateTeamRepository,
    ListTeamRepository,
    LoadTeamRepository,
    EditTeamRepository
{
  async create(team: CreateTeamModel): Promise<TeamModel> {
    // Validate contract
    if (
      (await prisma.contract.findUnique({ where: { id: team.contractId } })) ==
      null
    ) {
      throw new Error("Invalid contractId");
    }
    // Validate optional skill if provided
    if (team.skillId) {
      const skill = await prisma.skill.findUnique({
        where: { id: team.skillId },
      });
      if (!skill) {
        throw new Error("Invalid skillId");
      }
      // Ensure skill belongs to same contract
      if (skill.contractId !== team.contractId) {
        throw new Error("Skill does not belong to the provided contract");
      }
    }

    // Optional uniqueness: identifier within contract
    const existing = await prisma.team.findFirst({
      where: { identifier: team.identifier, contractId: team.contractId },
    });
    if (existing) {
      throw new Error("Team identifier already in use for this contract");
    }

    return await prisma.team.create({
      data: {
        identifier: team.identifier,
        carPlate: team.carPlate ?? null,
        contractId: team.contractId,
        skillId: team.skillId ?? null,
      },
    });
  }

  async list(contractId?: string): Promise<TeamModel[]> {
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/30401f24-6950-40a9-849b-74593d3a5507',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'team-postgresql-repository.ts:56',message:'list() entry',data:{contractId,hasContractId:!!contractId},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A,C'})}).catch(()=>{});
    // #endregion
    
    // Check if contract exists
    if (contractId) {
      const contractExists = await prisma.contract.findUnique({ where: { id: contractId } });
      // #region agent log
      fetch('http://127.0.0.1:7243/ingest/30401f24-6950-40a9-849b-74593d3a5507',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'team-postgresql-repository.ts:60',message:'contract check',data:{contractId,contractExists:!!contractExists,contractNumber:contractExists?.number},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'C'})}).catch(()=>{});
      // #endregion
      
      // Check total teams in database
      const totalTeams = await prisma.team.count();
      // #region agent log
      fetch('http://127.0.0.1:7243/ingest/30401f24-6950-40a9-849b-74593d3a5507',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'team-postgresql-repository.ts:65',message:'total teams check',data:{totalTeams},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
      // #endregion
    }
    
    const whereClause = contractId ? { contractId } : {};
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/30401f24-6950-40a9-849b-74593d3a5507',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'team-postgresql-repository.ts:70',message:'before prisma query',data:{whereClause},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'D'})}).catch(()=>{});
    // #endregion
    const result = await prisma.team.findMany({
      where: whereClause,
      include: {
        skill: { select: { name: true, monthlyCost: true } },
        contract: { select: { contractor: true, number: true } },
      },
    });
    // #region agent log
    fetch('http://127.0.0.1:7243/ingest/30401f24-6950-40a9-849b-74593d3a5507',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'team-postgresql-repository.ts:80',message:'after prisma query',data:{resultCount:result.length,teams:result.map(t=>({id:t.id,identifier:t.identifier,skillId:t.skillId,contractId:t.contractId}))},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A,D,E'})}).catch(()=>{});
    // #endregion
    return result;
  }

  async load(id: string): Promise<TeamModel | null> {
    return await prisma.team.findUnique({
      where: { id },
      include: {
        skill: { select: { name: true } },
        contract: { select: { contractor: true, number: true } },
      },
    });
  }

  async edit(teamData: TeamModel): Promise<TeamModel> {
    if (!teamData.id) {
      throw new Error("Team ID is required");
    }

    // Validate contract if changed
    if (teamData.contractId) {
      const contract = await prisma.contract.findUnique({
        where: { id: teamData.contractId },
      });
      if (!contract) {
        throw new Error("Contract not found");
      }
    }

    // Validate skill if provided
    if (teamData.skillId) {
      const skill = await prisma.skill.findUnique({
        where: { id: teamData.skillId },
      });
      if (!skill) {
        throw new Error("Skill not found");
      }
      // Ensure skill belongs to same contract
      if (teamData.contractId && skill.contractId !== teamData.contractId) {
        throw new Error("Skill does not belong to the provided contract");
      }
    }

    // Enforce identifier uniqueness per contract when updating
    const existing = await prisma.team.findFirst({
      where: {
        identifier: teamData.identifier,
        contractId: teamData.contractId,
        NOT: { id: teamData.id },
      },
    });
    if (existing) {
      throw new Error("Team identifier already in use for this contract");
    }

    const { id, createdAt, updatedAt, ...updateData } = teamData;
    const filteredData = Object.fromEntries(
      Object.entries(updateData).filter(([_, value]) => value !== null)
    );
    return await prisma.team.update({
      where: { id },
      data: filteredData,
    });
  }
}
