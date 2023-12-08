def get_prioridade(direcionamento, hash_nota_prioridade):
  if direcionamento == 'RELOCAÇÃO RAMAL':
    direcionamento = 'RELOCAÇÃO DE RAMAL'

  if not direcionamento in list(hash_nota_prioridade.keys()):
    return 30
    
  if direcionamento != 'NORMALIZAÇÃO C48':
    return hash_nota_prioridade[direcionamento]
  else:
    return 70
 