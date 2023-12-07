def get_prioridade(direcionamento, hash_nota_prioridade):
  if direcionamento == 'RELOCAÇÃO RAMAL':
    direcionamento = 'RELOCAÇÃO DE RAMAL'
    
  if direcionamento != 'NORMALIZAÇÃO C48':
    return hash_nota_prioridade[direcionamento]
  else:
    return 70
 