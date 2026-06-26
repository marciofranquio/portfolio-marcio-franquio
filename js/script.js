/* ============================================================
   Portfólio — Márcio Franquio
   JavaScript (sem frameworks ou bibliotecas)
   Recursos: troca de tema, menu responsivo, link ativo na
   navegação e validação do formulário de contato.
   ============================================================ */

// Executa o código somente após o carregamento completo do HTML
document.addEventListener("DOMContentLoaded", function () {
  "use strict";

  /* ============================================================
     1) TEMA CLARO / ESCURO
     Alterna o atributo data-theme do <html> e guarda a
     preferência no navegador (localStorage) para mantê-la.
     ============================================================ */
  const html = document.documentElement;
  const botaoTema = document.getElementById("botaoTema");
  const iconeTema = document.getElementById("iconeTema");

  // Atualiza o ícone conforme o tema atual (lua = claro, sol = escuro)
  function atualizarIconeTema(tema) {
    iconeTema.textContent = tema === "dark" ? "☀" : "☾";
  }

  // Recupera o tema salvo anteriormente, se existir
  const temaSalvo = localStorage.getItem("tema");
  if (temaSalvo) {
    html.setAttribute("data-theme", temaSalvo);
  }
  atualizarIconeTema(html.getAttribute("data-theme"));

  // Ao clicar no botão, inverte o tema e salva a escolha
  botaoTema.addEventListener("click", function () {
    const temaAtual = html.getAttribute("data-theme");
    const novoTema = temaAtual === "dark" ? "light" : "dark";
    html.setAttribute("data-theme", novoTema);
    localStorage.setItem("tema", novoTema);
    atualizarIconeTema(novoTema);
  });

  /* ============================================================
     2) MENU RESPONSIVO (hambúrguer)
     Abre e fecha o menu em telas pequenas.
     ============================================================ */
  const botaoMenu = document.getElementById("botaoMenu");
  const navLista = document.getElementById("navLista");

  function alternarMenu() {
    const aberto = navLista.classList.toggle("aberto");
    botaoMenu.classList.toggle("aberto", aberto);
    botaoMenu.setAttribute("aria-expanded", aberto ? "true" : "false");
    botaoMenu.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
  }

  botaoMenu.addEventListener("click", alternarMenu);

  // Fecha o menu ao clicar em qualquer link (útil no celular)
  const links = document.querySelectorAll(".nav-link");
  links.forEach(function (link) {
    link.addEventListener("click", function () {
      if (navLista.classList.contains("aberto")) {
        alternarMenu();
      }
    });
  });

  /* ============================================================
     3) LINK ATIVO NA NAVEGAÇÃO (scrollspy)
     Destaca o item do menu correspondente à seção visível.
     Usa IntersectionObserver (API nativa do navegador).
     ============================================================ */
  const secoes = document.querySelectorAll("main section[id]");

  const observador = new IntersectionObserver(
    function (entradas) {
      entradas.forEach(function (entrada) {
        if (entrada.isIntersecting) {
          const id = entrada.target.getAttribute("id");
          links.forEach(function (link) {
            const alvo = link.getAttribute("href") === "#" + id;
            link.classList.toggle("ativo", alvo);
          });
        }
      });
    },
    { rootMargin: "-45% 0px -50% 0px" } // considera o centro da tela
  );

  secoes.forEach(function (secao) {
    observador.observe(secao);
  });

  /* ============================================================
     4) VALIDAÇÃO DO FORMULÁRIO DE CONTATO
     Verifica campos vazios, valida o formato do e-mail e,
     se tudo estiver correto, simula o envio: limpa o
     formulário e exibe um modal de confirmação.
     ============================================================ */
  const form = document.getElementById("formContato");
  const modal = document.getElementById("modal");
  const modalFechar = document.getElementById("modalFechar");

  // Número de WhatsApp que vai RECEBER as mensagens do formulário.
  // Formato: código do país (55) + DDD + número, só dígitos.
  const WHATSAPP = "5549989021742"; // (49) 9 8902-1742

  // Expressão regular simples para validar e-mail (ex.: usuario@dominio.com)
  const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // Mostra uma mensagem de erro em um campo específico
  function definirErro(idCampo, idErro, mensagem) {
    const campo = document.getElementById(idCampo).closest(".campo");
    const erro = document.getElementById(idErro);
    campo.classList.add("invalido");
    erro.textContent = mensagem;
  }

  // Limpa o estado de erro de um campo
  function limparErro(idCampo, idErro) {
    const campo = document.getElementById(idCampo).closest(".campo");
    const erro = document.getElementById(idErro);
    campo.classList.remove("invalido");
    erro.textContent = "";
  }

  form.addEventListener("submit", function (evento) {
    // Impede o envio padrão para validar com JavaScript
    evento.preventDefault();

    const nome = document.getElementById("nome").value.trim();
    const email = document.getElementById("email").value.trim();
    const mensagem = document.getElementById("mensagem").value.trim();

    let valido = true;

    // Validação do nome
    if (nome === "") {
      definirErro("nome", "erroNome", "Por favor, informe seu nome.");
      valido = false;
    } else {
      limparErro("nome", "erroNome");
    }

    // Validação do e-mail
    if (email === "") {
      definirErro("email", "erroEmail", "Por favor, informe seu e-mail.");
      valido = false;
    } else if (!regexEmail.test(email)) {
      definirErro("email", "erroEmail", "Digite um e-mail válido (ex.: nome@dominio.com).");
      valido = false;
    } else {
      limparErro("email", "erroEmail");
    }

    // Validação da mensagem
    if (mensagem === "") {
      definirErro("mensagem", "erroMensagem", "Escreva uma mensagem antes de enviar.");
      valido = false;
    } else {
      limparErro("mensagem", "erroMensagem");
    }

    // Se tudo estiver correto, envia a mensagem de verdade pelo WhatsApp
    if (valido) {
      // Monta o texto que chega para o Márcio, já formatado
      const texto =
        "Olá, Márcio! Vim pelo seu portfólio.%0A%0A" +
        "*Nome:* " + encodeURIComponent(nome) + "%0A" +
        "*E-mail:* " + encodeURIComponent(email) + "%0A" +
        "*Mensagem:* " + encodeURIComponent(mensagem);

      // Abre a conversa no WhatsApp (app ou WhatsApp Web) com a mensagem pronta
      window.open("https://wa.me/" + WHATSAPP + "?text=" + texto, "_blank");

      form.reset();               // limpa os campos
      abrirModal();               // exibe a confirmação na tela
    }
  });

  // Remove o erro do campo assim que o usuário começa a corrigir
  ["nome", "email", "mensagem"].forEach(function (id) {
    document.getElementById(id).addEventListener("input", function () {
      limparErro(id, "erro" + id.charAt(0).toUpperCase() + id.slice(1));
    });
  });

  /* ============================================================
     5) MODAL DE CONFIRMAÇÃO
     ============================================================ */
  function abrirModal() {
    modal.removeAttribute("hidden");
  }
  function fecharModal() {
    modal.setAttribute("hidden", "");
  }

  modalFechar.addEventListener("click", fecharModal);

  // Fecha o modal ao clicar fora da caixa
  modal.addEventListener("click", function (evento) {
    if (evento.target === modal) {
      fecharModal();
    }
  });

  // Fecha o modal com a tecla Esc
  document.addEventListener("keydown", function (evento) {
    if (evento.key === "Escape" && !modal.hasAttribute("hidden")) {
      fecharModal();
    }
  });

  /* ============================================================
     6) BARRA DE PROGRESSO DE ROLAGEM
     Aumenta a largura da barra conforme o usuário rola a página.
     ============================================================ */
  const progresso = document.getElementById("progresso");
  function atualizarProgresso() {
    const topo = window.scrollY;
    const altura = document.documentElement.scrollHeight - window.innerHeight;
    const percentual = altura > 0 ? (topo / altura) * 100 : 0;
    progresso.style.width = percentual + "%";
  }
  window.addEventListener("scroll", atualizarProgresso, { passive: true });
  atualizarProgresso();

  /* ============================================================
     7) ANIMAÇÃO "APARECER AO ROLAR"
     Adiciona a classe .reveal nos elementos e revela cada um
     quando entra na tela (efeito suave de fade + subida).
     ============================================================ */
  const prefereMenosAnimacao = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (!prefereMenosAnimacao) {
    // Seletores dos blocos que devem ser animados
    const alvos = document.querySelectorAll(
      ".secao-cabecalho, .secao-intro, .sobre-foto, .sobre-conteudo, " +
        ".timeline-item, .formacao-col, .projeto, .portfolio-cta, " +
        ".contato-intro, .formulario"
    );

    alvos.forEach(function (el, indice) {
      el.classList.add("reveal");
      // pequeno atraso escalonado para um efeito em cascata
      el.style.transitionDelay = (indice % 3) * 0.08 + "s";
    });

    const observadorReveal = new IntersectionObserver(
      function (entradas, obs) {
        entradas.forEach(function (entrada) {
          if (entrada.isIntersecting) {
            entrada.target.classList.add("visivel");
            obs.unobserve(entrada.target); // anima só uma vez
          }
        });
      },
      { threshold: 0.15 }
    );

    alvos.forEach(function (el) {
      observadorReveal.observe(el);
    });
  }

  /* ============================================================
     8) LIGHTBOX — VISUALIZAR ARTE AMPLIADA
     Ao clicar em uma imagem da galeria, abre a versão grande.
     Funciona automaticamente quando há <img> dentro de
     ".projeto-moldura" (basta substituir o placeholder pela arte).
     ============================================================ */
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxLegenda = document.getElementById("lightboxLegenda");
  const lightboxFechar = document.getElementById("lightboxFechar");

  // Usa delegação de evento: ouve cliques na grade inteira
  const grade = document.querySelector(".portfolio-grid");
  if (grade) {
    grade.addEventListener("click", function (evento) {
      const img = evento.target.closest(".projeto-moldura img");
      if (!img) return; // clicou fora de uma imagem
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      // usa o título do projeto como legenda
      const card = img.closest(".projeto");
      const titulo = card ? card.querySelector("h4") : null;
      lightboxLegenda.textContent = titulo ? titulo.textContent : img.alt;
      lightbox.removeAttribute("hidden");
    });
  }

  function fecharLightbox() {
    lightbox.setAttribute("hidden", "");
    lightboxImg.removeAttribute("src");
  }
  lightboxFechar.addEventListener("click", fecharLightbox);
  lightbox.addEventListener("click", function (evento) {
    if (evento.target === lightbox) fecharLightbox();
  });
  document.addEventListener("keydown", function (evento) {
    if (evento.key === "Escape" && !lightbox.hasAttribute("hidden")) {
      fecharLightbox();
    }
  });
});
