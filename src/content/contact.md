---
Title: Contact
Image: themes/dimension/images/contact.jpg
Template: single
Nav: 4
---

### Besoin de me contacter ?
 - Ci-dessous, mon adresse e-mail à décoder via une commande __PowerShell__
```
[string](0..21|%{[char][int](23+("78868985888241859476749222769478797923768886").substring(($_*2),2))})-replace " "
```
 - Retrouvez également mes informations personnelles dans ce QR code
![contact]({{ '/themes/dimension/images/qr_code.jpg' | url }} "mon adresse e-mail")

### À la recherche de modules PowerShell sur la sécurité ?
 - Ci-dessous, les liens vers mes modestes contributions sur le sujet :
  + Mes modules sur [GitHub](https://github.com/MS-LUF)
  + Mes modules sur [GitLab](https://gitlab.com/MS-LUF/)
  + Mes modules sur [PowerShell Gallery](https://www.powershellgallery.com/profiles/MS-LUF/)

Merci de votre visite,

Lucas CUEFF