import packageInfo from '../../package.json';

export const environment = {
  appVersion: packageInfo.version,
  production: true,
  name: 'CadastroFormularioProd',
  base_url: 'http://localhost:3000'
};
