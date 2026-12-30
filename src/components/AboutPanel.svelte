<script lang="ts">
  import { sanitizeExternalUrl } from "../core/settingsDialog.ts";
  import type { AboutPanelProps } from "../core/svelteComponentProps.ts";
  import { formatVersionLabel } from "../core/titlebarLayout.ts";
  import Accordion from "./Accordion.svelte";
  import Card from "./Card.svelte";
  import Chip from "./Chip.svelte";
  import Icon from "./Icon.svelte";

  const {
    appName,
    version,
    description,
    license,
    licenseUrl,
    author,
    authorUrl,
    repositoryUrl,
    repositoryLabel = "リポジトリ",
    icon = "apps",
    iconSrc,
    iconAlt = "",
    licenses = [],
    releases = [],
    extraSection,
  }: AboutPanelProps = $props();

  const safeLicenseUrl = $derived(sanitizeExternalUrl(licenseUrl));
  const safeAuthorUrl = $derived(sanitizeExternalUrl(authorUrl));
  const safeRepoUrl = $derived(sanitizeExternalUrl(repositoryUrl));
  const versionLabel = $derived(formatVersionLabel(version));
</script>

<div class="aq-stack aq-gap-4">
  <Card variant="filled">
    <div class="aq-cluster" style:gap="var(--aq-space-4)">
      {#if iconSrc}
        <img
          src={iconSrc}
          alt={iconAlt}
          style:inline-size="3.25rem"
          style:block-size="3.25rem"
          style:border-radius="var(--aq-radius-md)"
          style:object-fit="contain"
        />
      {:else}
        <div
          style:display="inline-flex"
          style:justify-content="center"
          style:align-items="center"
          style:inline-size="3.25rem"
          style:block-size="3.25rem"
          style:color="var(--on-primary-container)"
          style:background-color="var(--primary-container)"
          style:border-radius="var(--aq-radius-md)"
        >
          <Icon name={icon} size="1.85rem" />
        </div>
      {/if}

      <div class="aq-stack" style:flex="1 1 auto" style:--aq-gap="0.25rem">
        <div class="aq-cluster">
          <strong style:font-size="1.15rem">{appName}</strong>
          {#if versionLabel}
            <Chip label={versionLabel} tone="primary" />
          {/if}
        </div>
        {#if description}
          <p class="aq-muted" style:margin="0" style:font-size="0.86rem">
            {description}
          </p>
        {/if}
      </div>
    </div>

    {#if license || author || safeRepoUrl}
      <div class="aq-cluster" style:padding-block-start="var(--aq-space-2)">
        {#if license}
          {#if safeLicenseUrl}
            <a
              href={safeLicenseUrl}
              target="_blank"
              rel="noopener noreferrer"
              class="aq-chip"
              style:text-decoration="none"
            >
              <Icon name="verified_user" size="0.95rem" />
              <span>ライセンス: {license}</span>
              <Icon name="open_in_new" size="0.85rem" />
            </a>
          {:else}
            <Chip label={`ライセンス: ${license}`} icon="verified_user" />
          {/if}
        {/if}

        {#if author}
          {#if safeAuthorUrl}
            <a
              href={safeAuthorUrl}
              target="_blank"
              rel="noopener noreferrer"
              class="aq-chip"
              style:text-decoration="none"
            >
              <span>開発: {author}</span>
              <Icon name="open_in_new" size="0.85rem" />
            </a>
          {:else}
            <Chip label={`開発: ${author}`} />
          {/if}
        {/if}

        {#if safeRepoUrl}
          <a
            href={safeRepoUrl}
            target="_blank"
            rel="noopener noreferrer"
            class="aq-chip"
            style:text-decoration="none"
          >
            <Icon name="code" size="0.95rem" />
            <span>{repositoryLabel}</span>
            <Icon name="open_in_new" size="0.85rem" />
          </a>
        {/if}
      </div>
    {/if}
  </Card>

  {#if extraSection}
    {@render extraSection()}
  {/if}

  {#if releases.length > 0}
    <div class="aq-stack aq-gap-2">
      <strong style:font-size="0.95rem">リリース履歴</strong>
      {#each releases as rel, idx (rel.version)}
        <Accordion
          title={`${formatVersionLabel(rel.version)}${rel.date ? ` (${rel.date})` : ""}`}
          icon="history"
          open={idx === 0}
        >
          <div class="aq-stack aq-gap-2">
            {#if rel.summary}
              <p style:margin="0" style:font-size="0.86rem">{rel.summary}</p>
            {/if}

            {#if rel.groups && rel.groups.length > 0}
              {#each rel.groups as group (group.id ?? group.label)}
                {#if group.items.length > 0}
                  <div class="aq-stack" style:--aq-gap="0.25rem">
                    <div>
                      <Chip
                        label={group.label}
                        icon={group.icon}
                        tone={group.tone ?? "secondary"}
                      />
                    </div>
                    <ul
                      style:margin="0"
                      style:padding-inline-start="1.25rem"
                      style:font-size="0.84rem"
                    >
                      {#each group.items as item, itemIdx (`${group.label}-${itemIdx}`)}
                        <li>{item}</li>
                      {/each}
                    </ul>
                  </div>
                {/if}
              {/each}
            {/if}

            {#if rel.items && rel.items.length > 0}
              <ul
                style:margin="0"
                style:padding-inline-start="1.25rem"
                style:font-size="0.84rem"
              >
                {#each rel.items as item, itemIdx (`${rel.version}-${itemIdx}`)}
                  <li>{item}</li>
                {/each}
              </ul>
            {/if}
          </div>
        </Accordion>
      {/each}
    </div>
  {/if}

  {#if licenses.length > 0}
    <Accordion
      title={`オープンソースライセンス (${licenses.length})`}
      icon="code"
    >
      <div class="aq-stack aq-gap-2">
        {#each licenses as item (item.name)}
          <Card variant="outlined">
            <div class="aq-cluster" style:justify-content="space-between">
              <div class="aq-cluster">
                <strong>{item.name}</strong>
                {#if item.version}
                  <span class="aq-muted aq-mono" style:font-size="0.78rem">
                    {formatVersionLabel(item.version)}
                  </span>
                {/if}
              </div>
              <Chip label={item.license} />
            </div>
            {#if item.copyright}
              <p class="aq-muted" style:margin="0" style:font-size="0.78rem">
                {item.copyright}
              </p>
            {/if}
            {#if sanitizeExternalUrl(item.url)}
              <div>
                <a
                  href={sanitizeExternalUrl(item.url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  style:font-size="0.8rem"
                  style:color="var(--primary)"
                >
                  {sanitizeExternalUrl(item.url)}
                </a>
              </div>
            {/if}
          </Card>
        {/each}
      </div>
    </Accordion>
  {/if}
</div>
